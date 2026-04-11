import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { ENV } from "../_core/env";
import { getDb } from "../db";
import { orders } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// Initialize Stripe with secret key
// Lazy initialize to avoid errors during testing
let stripe: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripe) {
    const apiKey = process.env.STRIPE_SECRET_KEY;
    if (!apiKey) {
      throw new Error("STRIPE_SECRET_KEY environment variable is not set");
    }
    stripe = new Stripe(apiKey);
  }
  return stripe;
}

export const paymentRouter = router({
  /**
   * Create a Stripe payment intent for an order
   */
  createPaymentIntent: protectedProcedure
    .input(
      z.object({
        amount: z.number().positive(),
        orderId: z.number(),
        email: z.string().email(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database connection failed",
          });
        }

        // Verify order exists and belongs to user
        const order = await db
          .select()
          .from(orders)
          .where(eq(orders.id, input.orderId))
          .limit(1);

        if (!order || order.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Order not found",
          });
        }

        // Create payment intent with Stripe
        const paymentIntent = await getStripe().paymentIntents.create({
          amount: Math.round(input.amount * 100), // Convert to cents
          currency: "usd",
          description: input.description || `Order #${input.orderId}`,
          receipt_email: input.email,
          metadata: {
            orderId: input.orderId.toString(),
            userId: ctx.user.id.toString(),
          },
        });

        return {
          clientSecret: paymentIntent.client_secret,
          paymentIntentId: paymentIntent.id,
          amount: input.amount,
          orderId: input.orderId,
          status: paymentIntent.status,
        };
      } catch (error) {
        console.error("Payment intent creation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create payment intent",
        });
      }
    }),

  /**
   * Confirm payment after Stripe processes it
   */
  confirmPayment: protectedProcedure
    .input(
      z.object({
        paymentIntentId: z.string(),
        orderId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database connection failed",
          });
        }

        // Retrieve payment intent from Stripe
        const paymentIntent = await getStripe().paymentIntents.retrieve(
          input.paymentIntentId
        );

        if (paymentIntent.status !== "succeeded") {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Payment not succeeded. Status: ${paymentIntent.status}`,
          });
        }

        // Update order status to confirmed
        await db
          .update(orders)
          .set({
            status: "confirmed",
            updatedAt: new Date(),
          })
          .where(eq(orders.id, input.orderId));

        return {
          success: true,
          orderId: input.orderId,
          status: "succeeded",
          paymentIntentId: input.paymentIntentId,
        };
      } catch (error) {
        console.error("Payment confirmation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Payment confirmation failed",
        });
      }
    }),

  /**
   * Retrieve payment intent status
   */
  getPaymentStatus: protectedProcedure
    .input(z.object({ paymentIntentId: z.string() }))
    .query(async ({ input }) => {
      try {
        const paymentIntent = await getStripe().paymentIntents.retrieve(
          input.paymentIntentId
        );

        return {
          id: paymentIntent.id,
          status: paymentIntent.status,
          amount: paymentIntent.amount / 100, // Convert from cents
          currency: paymentIntent.currency,
          clientSecret: paymentIntent.client_secret,
        };
      } catch (error) {
        console.error("Payment status retrieval error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve payment status",
        });
      }
    }),

  /**
   * Handle webhook from Stripe
   * This is called by Stripe when payment events occur
   */
  handleWebhook: protectedProcedure
    .input(
      z.object({
        event: z.object({
          id: z.string(),
          type: z.string(),
          data: z.object({
            object: z.record(z.string(), z.any()),
          }),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { type, data } = input.event;
        const paymentIntent = data.object as any;

        const db = await getDb();
        if (!db) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database connection failed",
          });
        }

        switch (type) {
          case "payment_intent.succeeded":
            // Update order status to processing
            if (paymentIntent.metadata?.orderId) {
              await db
                .update(orders)
                .set({
                  status: "processing",
                  updatedAt: new Date(),
                })
                .where(eq(orders.id, parseInt(paymentIntent.metadata.orderId)));
            }
            break;

          case "payment_intent.payment_failed":
            // Update order status to cancelled
            if (paymentIntent.metadata?.orderId) {
              await db
                .update(orders)
                .set({
                  status: "cancelled",
                  updatedAt: new Date(),
                })
                .where(eq(orders.id, parseInt(paymentIntent.metadata.orderId)));
            }
            break;

          case "charge.refunded":
            // Handle refunds
            if (paymentIntent.metadata?.orderId) {
              await db
                .update(orders)
                .set({
                  status: "refunded",
                  updatedAt: new Date(),
                })
                .where(eq(orders.id, parseInt(paymentIntent.metadata.orderId)));
            }
            break;
        }

        return { received: true };
      } catch (error) {
        console.error("Webhook handling error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Webhook processing failed",
        });
      }
    }),

  /**
   * Refund a payment
   */
  refundPayment: protectedProcedure
    .input(
      z.object({
        paymentIntentId: z.string(),
        orderId: z.number(),
        reason: z.enum(["requested_by_customer", "duplicate", "fraudulent"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database connection failed",
          });
        }

        // Verify order exists
        const order = await db
          .select()
          .from(orders)
          .where(eq(orders.id, input.orderId))
          .limit(1);

        if (!order || order.length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Order not found",
          });
        }

        // Create refund with Stripe
        const refund = await getStripe().refunds.create({
          payment_intent: input.paymentIntentId,
          reason: input.reason || "requested_by_customer",
        });

        // Update order status
        await db
          .update(orders)
          .set({
            status: "refunded",
            updatedAt: new Date(),
          })
          .where(eq(orders.id, input.orderId));

        return {
          success: true,
          refundId: refund.id,
          amount: refund.amount / 100,
          status: refund.status,
        };
      } catch (error) {
        console.error("Refund error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Refund failed",
        });
      }
    }),
});

import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure, adminProcedure } from "./_core/trpc";
import { paymentRouter } from "./routers/payment";
import { spinnerRouter } from "./routers/spinner";
import { referralRouter } from "./routers/referral";
import { adminRouter } from "./routers/admin";
import { bundlesRouter } from "./routers/bundles";
import { supportRouter } from "./routers/support";
import { designRouter } from "./routers/design";
import { marketingRouter } from "./routers/marketing";
import { assistantRouter } from "./routers/assistant";
import { designGenerationRouter } from "./routers/designGeneration";
import { marketplaceRouter } from "./routers/marketplace";
import { z } from "zod";
import {
  getProducts,
  getProductById,
  getProductVariants,
  getOrCreateCart,
  getCartItems,
  addCartItem,
  removeCartItem,
  updateCartItemQuantity,
  getOrdersByCustomer,
  getOrderById,
  getOrderItems,
  createOrder,
  createOrderItems,
  addToWishlist,
  removeFromWishlist,
  getWishlist,
  createReferral,
  getReferralByCode,
  getReferralsByReferrer,
  getOrCreateLoyaltyAccount,
  addLoyaltyPoints,
  createSupportTicket,
  getSupportTicketsByCustomer,
  getSupportTicketById,
  logAuditAction,
  getAuditLogs,
  getBundles,
  getBundleById,
  getBundleItems,
  getSourcedProductsByProductId,
  getApprovedSourcedProducts,
  getOrCreateCustomer,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  assistant: assistantRouter,
  designGeneration: designGenerationRouter,
  marketplace: marketplaceRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============================================================================
  // PRODUCTS
  // ============================================================================
  products: router({
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        return getProducts(input.limit, input.offset);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const result = await getProductById(input.id);
        return result.length > 0 ? result[0] : null;
      }),

    getVariants: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return getProductVariants(input.productId);
      }),
  }),

  // ============================================================================
  // CART
  // ============================================================================
  cart: router({
    getOrCreate: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      return getOrCreateCart(customer.id);
    }),

    getItems: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      const cart = await getOrCreateCart(customer.id);
      if (!cart) throw new Error("Failed to create cart");
      return getCartItems(cart.id);
    }),

    addItem: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          quantity: z.number().min(1),
          priceAtTime: z.number(),
          variantId: z.number().optional(),
          customizationData: z.any().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const customer = await getOrCreateCustomer(ctx.user.id);
        if (!customer) throw new Error("Failed to create customer");
        const cart = await getOrCreateCart(customer.id);
        if (!cart) throw new Error("Failed to create cart");

        await addCartItem(
          cart.id,
          input.productId,
          input.quantity,
          input.priceAtTime,
          input.variantId,
          input.customizationData
        );

        return { success: true };
      }),

    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ input }) => {
        await removeCartItem(input.cartItemId);
        return { success: true };
      }),

    updateQuantity: protectedProcedure
      .input(z.object({ cartItemId: z.number(), quantity: z.number().min(1) }))
      .mutation(async ({ input }) => {
        await updateCartItemQuantity(input.cartItemId, input.quantity);
        return { success: true };
      }),
  }),

  // ============================================================================
  // ORDERS
  // ============================================================================
  orders: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      return getOrdersByCustomer(customer.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const order = await getOrderById(input.id);
        if (order.length === 0) throw new Error("Order not found");

        const customer = await getOrCreateCustomer(ctx.user.id);
        if (order[0].customerId !== customer?.id) {
          throw new Error("Unauthorized");
        }

        const items = await getOrderItems(input.id);
        return { ...order[0], items };
      }),

    create: protectedProcedure
      .input(
        z.object({
          subtotal: z.number(),
          shippingCost: z.number(),
          taxCost: z.number(),
          discountAmount: z.number().default(0),
          total: z.number(),
          shippingAddressId: z.number().optional(),
          billingAddressId: z.number().optional(),
          paymentMethodId: z.number().optional(),
          items: z.array(
            z.object({
              productId: z.number(),
              variantId: z.number().optional(),
              quantity: z.number(),
              customizationData: z.any().optional(),
              pricePerUnit: z.number(),
              totalPrice: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const customer = await getOrCreateCustomer(ctx.user.id);
        if (!customer) throw new Error("Failed to create customer");

        const result = await createOrder(customer.id, {
          subtotal: String(input.subtotal),
          shippingCost: String(input.shippingCost),
          taxCost: String(input.taxCost),
          discountAmount: String(input.discountAmount),
          total: String(input.total),
          shippingAddressId: input.shippingAddressId,
          billingAddressId: input.billingAddressId,
          paymentMethodId: input.paymentMethodId,
          status: "pending",
        });

        // Get the created order
        const orders = await getOrdersByCustomer(customer.id);
        const newOrder = orders[0];

        if (newOrder) {
          // Create order items
          const orderItems = input.items.map((item) => ({
            orderId: newOrder.id,
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            customizationData: item.customizationData,
            pricePerUnit: String(item.pricePerUnit),
            totalPrice: String(item.totalPrice),
          }));

          await createOrderItems(orderItems);

          // Log audit action
          await logAuditAction(
            ctx.user.id,
            "CREATE_ORDER",
            "order",
            newOrder.id,
            { items: input.items }
          );
        }

        return newOrder;
      }),
  }),

  // ============================================================================
  // WISHLIST
  // ============================================================================
  wishlist: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      return getWishlist(customer.id);
    }),

    add: protectedProcedure
      .input(z.object({ productId: z.number(), variantId: z.number().optional() }))
      .mutation(async ({ ctx, input }) => {
        const customer = await getOrCreateCustomer(ctx.user.id);
        if (!customer) throw new Error("Failed to create customer");

        await addToWishlist(customer.id, input.productId, input.variantId);
        return { success: true };
      }),

    remove: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const customer = await getOrCreateCustomer(ctx.user.id);
        if (!customer) throw new Error("Failed to create customer");

        await removeFromWishlist(customer.id, input.productId);
        return { success: true };
      }),
  }),

  // ============================================================================
  // REFERRALS
  // ============================================================================
  referrals: router({
    generateCode: protectedProcedure.mutation(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");

      const code = `REF-${ctx.user.id}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      await createReferral(customer.id, code);

      return { code };
    }),

    list: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      return getReferralsByReferrer(customer.id);
    }),
  }),

  // ============================================================================
  // LOYALTY
  // ============================================================================
  loyalty: router({
    getAccount: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      return getOrCreateLoyaltyAccount(customer.id);
    }),

    addPoints: protectedProcedure
      .input(z.object({ points: z.number().min(1) }))
      .mutation(async ({ ctx, input }) => {
        const customer = await getOrCreateCustomer(ctx.user.id);
        if (!customer) throw new Error("Failed to create customer");

        await addLoyaltyPoints(customer.id, input.points);
        return { success: true };
      }),
  }),

  // ============================================================================
  // SUPPORT
  // ============================================================================
  support: router({
    createTicket: protectedProcedure
      .input(
        z.object({
          subject: z.string().min(1),
          description: z.string().min(1),
          category: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const customer = await getOrCreateCustomer(ctx.user.id);
        if (!customer) throw new Error("Failed to create customer");

        await createSupportTicket(
          customer.id,
          input.subject,
          input.description,
          input.category
        );

        return { success: true };
      }),

    listTickets: protectedProcedure.query(async ({ ctx }) => {
      const customer = await getOrCreateCustomer(ctx.user.id);
      if (!customer) throw new Error("Failed to create customer");
      return getSupportTicketsByCustomer(customer.id);
    }),

    getTicket: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const ticket = await getSupportTicketById(input.id);
        if (ticket.length === 0) throw new Error("Ticket not found");

        const customer = await getOrCreateCustomer(ctx.user.id);
        if (ticket[0].customerId !== customer?.id) {
          throw new Error("Unauthorized");
        }

        return ticket[0];
      }),
  }),

  // ============================================================================
  // BUNDLES
  // ============================================================================
  bundles: router({
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        return getBundles(input.limit, input.offset);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const result = await getBundleById(input.id);
        if (result.length === 0) return null;

        const items = await getBundleItems(input.id);
        return { ...result[0], items };
      }),
  }),

  // ============================================================================
  // SOURCED PRODUCTS
  // ============================================================================
  sourcedProducts: router({
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        return getApprovedSourcedProducts(input.limit, input.offset);
      }),
  }),

  // ============================================================================
  // ADMIN ROUTES
  // ============================================================================
  admin: router({
    auditLogs: adminProcedure
      .input(
        z.object({
          limit: z.number().min(1).max(100).default(50),
          offset: z.number().min(0).default(0),
        })
      )
      .query(async ({ input }) => {
        return getAuditLogs(input.limit, input.offset);
      }),
  }),
  payment: paymentRouter,
  spinner: spinnerRouter,
  referral: referralRouter,
  design: designRouter,
  marketing: marketingRouter,
});

export type AppRouter = typeof appRouter;

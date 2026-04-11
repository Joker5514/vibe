import { protectedProcedure, adminProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

export const supportRouter = router({
  createTicket: protectedProcedure
    .input(z.object({
      subject: z.string(),
      message: z.string(),
      category: z.enum(["order", "product", "shipping", "billing", "other"]),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        return {
          ticketId: Math.floor(Math.random() * 100000),
          status: "open",
          subject: input.subject,
          createdAt: new Date(),
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create support ticket",
        });
      }
    }),

  getTickets: protectedProcedure
    .query(async ({ ctx }) => {
      try {
        return {
          tickets: [],
          total: 0,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch tickets",
        });
      }
    }),

  listAllTickets: adminProcedure
    .input(z.object({
      status: z.enum(["open", "in_progress", "resolved", "closed"]).optional(),
      limit: z.number().default(50),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      try {
        return {
          tickets: [],
          total: 0,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch tickets",
        });
      }
    }),

  updateTicketStatus: adminProcedure
    .input(z.object({
      ticketId: z.number(),
      status: z.enum(["open", "in_progress", "resolved", "closed"]),
    }))
    .mutation(async ({ input }) => {
      try {
        return {
          success: true,
          ticketId: input.ticketId,
          newStatus: input.status,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update ticket",
        });
      }
    }),

  addMessage: protectedProcedure
    .input(z.object({
      ticketId: z.number(),
      message: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        return {
          success: true,
          messageId: Math.floor(Math.random() * 100000),
          ticketId: input.ticketId,
          timestamp: new Date(),
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to add message",
        });
      }
    }),
});

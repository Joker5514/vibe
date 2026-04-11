import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

export const bundlesRouter = router({
  listBundles: publicProcedure
    .input(z.object({
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input }) => {
      try {
        return {
          bundles: [
            {
              id: 1,
              name: "Team Starter Pack",
              description: "Perfect for small teams and groups",
              discount: 15,
              items: [
                { productId: 1, quantity: 5, name: "Premium T-Shirt" },
              ],
              price: 149.99,
              originalPrice: 179.99,
            },
            {
              id: 2,
              name: "Family Matching Set",
              description: "Coordinated designs for the whole family",
              discount: 20,
              items: [
                { productId: 1, quantity: 4, name: "Premium T-Shirt" },
              ],
              price: 119.99,
              originalPrice: 149.99,
            },
          ],
          total: 2,
          limit: input.limit,
          offset: input.offset,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch bundles",
        });
      }
    }),

  getRecommendations: publicProcedure
    .input(z.object({
      productId: z.number(),
    }))
    .query(async ({ input }) => {
      try {
        return {
          frequentlyBoughtTogether: [
            { id: 2, name: "Complementary Product 1", price: 29.99 },
            { id: 3, name: "Complementary Product 2", price: 34.99 },
          ],
          completeTheSet: [
            { id: 4, name: "Matching Hoodie", price: 54.99 },
          ],
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch recommendations",
        });
      }
    }),
});

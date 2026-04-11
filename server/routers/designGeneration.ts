import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";
import { generateImage } from "../_core/imageGeneration";

/**
 * Design Generation Router
 * Generates custom shirt designs using AI image generation
 */
export const designGenerationRouter = router({
  /**
   * Generate a custom shirt design based on a text prompt
   */
  generateDesign: publicProcedure
    .input(
      z.object({
        prompt: z.string().describe("Description of the design to generate"),
        style: z.string().optional().describe("Design style (e.g., 'minimalist', 'bold', 'vintage', 'modern')"),
        colorScheme: z.string().optional().describe("Color scheme (e.g., 'monochrome', 'vibrant', 'pastel')"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Enhance the prompt with design context
        const enhancedPrompt = `Create a custom t-shirt design with the following specifications:
- Design: ${input.prompt}
- Style: ${input.style || "modern"}
- Color Scheme: ${input.colorScheme || "vibrant"}
- Format: The design should be centered on a white/light background, suitable for screen printing
- Dimensions: Square format (1:1 aspect ratio)
- Quality: High quality, professional design
- No text or watermarks`;

        // Generate the image
        const result = await generateImage({
          prompt: enhancedPrompt,
        });

        return {
          success: true,
          designUrl: result.url,
          prompt: input.prompt,
          style: input.style || "modern",
          colorScheme: input.colorScheme || "vibrant",
        };
      } catch (error) {
        console.error("Design generation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate design. Please try again.",
        });
      }
    }),

  /**
   * Generate multiple design variations
   */
  generateDesignVariations: publicProcedure
    .input(
      z.object({
        prompt: z.string().describe("Base description for the design"),
        count: z.number().min(1).max(4).default(3).describe("Number of variations to generate (1-4)"),
        style: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const variations = [];

        for (let i = 0; i < input.count; i++) {
          const styleVariations = [
            "minimalist",
            "bold and vibrant",
            "vintage",
            "modern geometric",
            "artistic watercolor",
          ];
          const style = input.style || styleVariations[i % styleVariations.length];

          const enhancedPrompt = `Create a unique t-shirt design variation:
- Base Concept: ${input.prompt}
- Style: ${style}
- Variation ${i + 1} of ${input.count}
- Format: Centered design on white background, suitable for screen printing
- Dimensions: Square format (1:1 aspect ratio)
- Quality: High quality, professional design`;

          const result = await generateImage({
            prompt: enhancedPrompt,
          });

          variations.push({
            id: i + 1,
            designUrl: result.url,
            style,
            prompt: input.prompt,
          });
        }

        return {
          success: true,
          variations,
          count: variations.length,
        };
      } catch (error) {
        console.error("Design variations generation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate design variations. Please try again.",
        });
      }
    }),

  /**
   * Get design suggestions based on product and preferences
   */
  getDesignSuggestions: publicProcedure
    .input(
      z.object({
        productType: z.string().describe("Type of product (e.g., 't-shirt', 'hoodie', 'sweatshirt')"),
        occasion: z.string().optional().describe("Occasion for the design (e.g., 'casual', 'professional', 'party')"),
        audience: z.string().optional().describe("Target audience (e.g., 'men', 'women', 'unisex', 'kids')"),
      })
    )
    .query(async ({ input }) => {
      try {
        // Use LLM to generate design suggestions
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are a creative design consultant for custom apparel. 
Generate 5 unique design suggestions that would work well for the specified product and context.
Format your response as a JSON array with objects containing: name, description, style, colorScheme, and prompt.`,
            },
            {
              role: "user",
              content: `Generate design suggestions for:
- Product: ${input.productType}
- Occasion: ${input.occasion || "general"}
- Audience: ${input.audience || "unisex"}

Please provide 5 creative, unique design suggestions that would appeal to this audience and occasion.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "design_suggestions",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        description: { type: "string" },
                        style: { type: "string" },
                        colorScheme: { type: "string" },
                        prompt: { type: "string" },
                      },
                      required: ["name", "description", "style", "colorScheme", "prompt"],
                      additionalProperties: false,
                    },
                  },
                },
                required: ["suggestions"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices?.[0]?.message?.content;
        const responseText = typeof content === "string" ? content : "{}";
        const parsed = JSON.parse(responseText);

        return {
          suggestions: parsed.suggestions || [],
          count: (parsed.suggestions || []).length,
          productType: input.productType,
          occasion: input.occasion || "general",
          audience: input.audience || "unisex",
        };
      } catch (error) {
        console.error("Design suggestions error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to get design suggestions. Please try again.",
        });
      }
    }),

  /**
   * Refine an existing design with modifications
   */
  refineDesign: publicProcedure
    .input(
      z.object({
        originalPrompt: z.string().describe("Original design prompt"),
        modifications: z.string().describe("Modifications to make to the design"),
        originalImageUrl: z.string().optional().describe("URL of the original design image"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const refinedPrompt = `Refine this t-shirt design:
- Original Design: ${input.originalPrompt}
- Modifications: ${input.modifications}
- Format: Centered design on white background, suitable for screen printing
- Dimensions: Square format (1:1 aspect ratio)
- Quality: High quality, professional design`;

        const result = await generateImage({
          prompt: refinedPrompt,
          ...(input.originalImageUrl && {
            originalImages: [
              {
                url: input.originalImageUrl,
                mimeType: "image/jpeg",
              },
            ],
          }),
        });

        return {
          success: true,
          refinedDesignUrl: result.url,
          originalPrompt: input.originalPrompt,
          modifications: input.modifications,
        };
      } catch (error) {
        console.error("Design refinement error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to refine design. Please try again.",
        });
      }
    }),
});

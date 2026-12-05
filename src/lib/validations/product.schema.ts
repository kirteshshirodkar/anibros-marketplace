
import { z } from "zod";

export const productQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),

    category: z.string().trim().optional(),

    minPrice: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().min(0).optional()
    ),

    maxPrice: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.coerce.number().min(0).optional()
    ),

    sort: z
      .enum(["newest", "price_asc", "price_desc"])
      .default("newest"),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(48).default(12),
  })
  .superRefine((data, ctx) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Minimum price cannot exceed maximum price",
        path: ["minPrice"],
      });
    }
  });

export type ProductQuery = z.infer<typeof productQuerySchema>;

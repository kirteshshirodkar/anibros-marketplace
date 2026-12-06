
import { z } from "zod";

export const LOW_STOCK_THRESHOLD = 5;

export const sellerInventoryQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  categoryId: z.string().optional(),

  stockStatus: z
    .enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"])
    .optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const stockQuantitySchema = z
  .number()
  .int("Stock must be a whole number")
  .min(0, "Stock cannot be negative")
  .max(1000000, "Stock quantity is too large");

export const updateInventorySchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("PRODUCT"),
    stock: stockQuantitySchema,
  }),

  z.object({
    type: z.literal("VARIANT"),
    variantId: z.string().min(1, "Variant ID is required"),
    stock: stockQuantitySchema,
  }),
]);

export type SellerInventoryQuery = z.infer<
  typeof sellerInventoryQuerySchema
>;

export type UpdateInventoryInput = z.infer<
  typeof updateInventorySchema
>;

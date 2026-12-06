
import { z } from "zod";

export const sellerOrderStatusSchema = z.enum([
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);

export const sellerOrderQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  status: sellerOrderStatusSchema.optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const updateSellerOrderStatusSchema = z.object({
  status: sellerOrderStatusSchema,
});

export type SellerOrderQuery = z.infer<
  typeof sellerOrderQuerySchema
>;

export type UpdateSellerOrderStatusInput = z.infer<
  typeof updateSellerOrderStatusSchema
>;

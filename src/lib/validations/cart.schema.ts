
import { z } from "zod";

export const addToCartSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  variantId: z.string().min(1).optional().nullable(),
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(99, "Maximum quantity per request is 99"),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;


export const updateCartItemSchema = z.object({
  quantity: z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(99, "Maximum quantity is 99"),
});

export type UpdateCartItemInput = z.infer<
  typeof updateCartItemSchema
>;

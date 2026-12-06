import { z } from "zod";

const productImageSchema = z.object({
  url: z.string().trim().url("Enter a valid image URL"),
  publicId: z.string().trim().min(1).max(255).optional().nullable(),
  alt: z.string().trim().max(200).optional().nullable(),
});

const productVariantSchema = z.object({
  name: z.string().trim().min(1).max(100),
  value: z.string().trim().min(1).max(100),
  price: z
    .union([
      z.string().regex(/^\d+(\.\d{1,2})?$/),
      z.number().finite().nonnegative(),
    ])
    .optional()
    .nullable(),
  stock: z.coerce.number().int().min(0).default(0),
});

export const sellerProductQuerySchema = z.object({
  search: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().max(100).optional(),
  ),

  categoryId: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().optional(),
  ),

  status: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.enum(["ACTIVE", "ON_HOLD", "ARCHIVED"]).optional(),
  ),

  sort: z
    .enum(["newest", "oldest", "name_asc", "price_asc", "price_desc"])
    .default("newest"),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(48).default(10),
});

export const createSellerProductSchema = z.object({
  name: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  price: z
    .union([
      z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid price"),
      z.number().finite().nonnegative(),
    ])
    .refine((value) => Number(value) > 0, "Price must be greater than zero"),
  stock: z.coerce.number().int().min(0),
  categoryId: z.string().trim().min(1),
  status: z.enum(["ACTIVE", "ON_HOLD", "ARCHIVED"]).default("ACTIVE"),
  images: z.array(productImageSchema).max(10).optional().default([]),
  variants: z.array(productVariantSchema).max(50).optional().default([]),
});

export const updateSellerProductSchema = createSellerProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type SellerProductQuery = z.infer<typeof sellerProductQuerySchema>;

export type CreateSellerProductInput = z.infer<
  typeof createSellerProductSchema
>;

export type UpdateSellerProductInput = z.infer<
  typeof updateSellerProductSchema
>;

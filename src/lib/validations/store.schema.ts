
import { z } from "zod";

export const updateStoreSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Store name must be at least 3 characters")
      .max(100, "Store name cannot exceed 100 characters")
      .optional(),

    slug: z
      .string()
      .trim()
      .min(3, "Store slug must be at least 3 characters")
      .max(100, "Store slug cannot exceed 100 characters")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can contain lowercase letters, numbers and hyphens"
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters")
      .nullable()
      .optional(),

    logo: z
      .string()
      .url("Please provide a valid logo URL")
      .nullable()
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one field must be provided",
    }
  );

export type UpdateStoreInput = z.infer<
  typeof updateStoreSchema
>;

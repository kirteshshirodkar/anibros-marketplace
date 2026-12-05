
import { z } from "zod";

export const createAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters")
    .max(100, "Full name is too long"),

  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20, "Phone number is too long"),

  line1: z
    .string()
    .trim()
    .min(5, "Address must contain at least 5 characters")
    .max(200, "Address is too long"),

  line2: z
    .string()
    .trim()
    .max(200, "Address is too long")
    .optional()
    .or(z.literal("")),

  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(100),

  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(100),

  postalCode: z
    .string()
    .trim()
    .min(3, "Enter a valid postal code")
    .max(15),

  country: z
    .string()
    .trim()
    .min(2, "Country is required")
    .max(100),

  isDefault: z.boolean().optional().default(false),
});

export type CreateAddressInput = z.infer<
  typeof createAddressSchema
>;

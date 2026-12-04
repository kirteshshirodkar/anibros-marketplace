import { z } from "zod";

export const registerCustomerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

export const registerSellerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8).max(72),
  storeName: z.string().min(2).max(60),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const customerSellerLoginSchema = loginSchema.extend({
  role: z.enum(["CUSTOMER", "SELLER"]),
});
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

export const customerLoginFormSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const sellerLoginFormSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const adminLoginFormSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const customerRegisterFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must have at least 2 characters")
      .max(50),
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const sellerRegisterFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must have at least 2 characters")
      .max(50),
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72),
    confirmPassword: z.string(),
    storeName: z
      .string()
      .trim()
      .min(2, "Store name must have at least 2 characters")
      .max(60),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type CustomerLoginFormData = z.infer<typeof customerLoginFormSchema>;
export type SellerLoginFormData = z.infer<typeof sellerLoginFormSchema>;
export type AdminLoginFormData = z.infer<typeof adminLoginFormSchema>;
export type CustomerRegisterFormData = z.infer<
  typeof customerRegisterFormSchema
>;
export type SellerRegisterFormData = z.infer<typeof sellerRegisterFormSchema>;

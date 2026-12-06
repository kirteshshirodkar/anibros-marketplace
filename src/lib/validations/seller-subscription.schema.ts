
import { z } from "zod";

export const updateSellerSubscriptionSchema = z.object({
  planType: z.enum(["FREE", "PRO"]),
});

export type UpdateSellerSubscriptionInput = z.infer<
  typeof updateSellerSubscriptionSchema
>;

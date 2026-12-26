import { z } from "zod";

export const createDistributorApplicationZodSchema = z.object({
  company: z.string().min(2, "Company name is required"),
  contactName: z.string().min(2, "Contact name is required"),
  workEmail: z.string().email("Invalid work email address"),
  phone: z.string().optional(),
  country: z.string().min(2, "Country or target market is required"),
  channel: z.string().min(1, "Primary sales channel is required"),
  selectedCategories: z.array(z.string()).optional(),
  products: z.array(z.string()).optional(),
  estimatedQuantity: z.string().min(1, "Estimated quantity is required"),
  deliveryNeed: z.string().min(10, "Delivery notes must be at least 10 characters"),
  consent: z.boolean().refine((val) => val === true, {
    message: "Consent confirmation is required",
  }),
});

export const updateDistributorApplicationZodSchema = z.object({
  status: z.enum(["PENDING", "REVIEWED", "APPROVED", "REJECTED"]).optional(),
  adminNotes: z.string().optional(),
});

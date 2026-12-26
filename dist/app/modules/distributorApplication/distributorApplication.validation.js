"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDistributorApplicationZodSchema = exports.createDistributorApplicationZodSchema = void 0;
const zod_1 = require("zod");
exports.createDistributorApplicationZodSchema = zod_1.z.object({
    company: zod_1.z.string().min(2, "Company name is required"),
    contactName: zod_1.z.string().min(2, "Contact name is required"),
    workEmail: zod_1.z.string().email("Invalid work email address"),
    phone: zod_1.z.string().optional(),
    country: zod_1.z.string().min(2, "Country or target market is required"),
    channel: zod_1.z.string().min(1, "Primary sales channel is required"),
    selectedCategories: zod_1.z.array(zod_1.z.string()).optional(),
    products: zod_1.z.array(zod_1.z.string()).optional(),
    estimatedQuantity: zod_1.z.string().min(1, "Estimated quantity is required"),
    deliveryNeed: zod_1.z.string().min(10, "Delivery notes must be at least 10 characters"),
    consent: zod_1.z.boolean().refine((val) => val === true, {
        message: "Consent confirmation is required",
    }),
});
exports.updateDistributorApplicationZodSchema = zod_1.z.object({
    status: zod_1.z.enum(["PENDING", "REVIEWED", "APPROVED", "REJECTED"]).optional(),
    adminNotes: zod_1.z.string().optional(),
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProductZodSchema = exports.createProductZodSchema = void 0;
const zod_1 = require("zod");
const productVariationSchema = zod_1.z.object({
    size: zod_1.z.string().optional(),
    color: zod_1.z.string().optional(),
    stock: zod_1.z.number().min(0),
    price: zod_1.z.number().optional(),
});
const specificationSchema = zod_1.z.object({
    name: zod_1.z.string(),
    value: zod_1.z.string(),
});
const faqSchema = zod_1.z.object({
    question: zod_1.z.string().min(1, "Question is required"),
    answer: zod_1.z.string().min(1, "Answer is required"),
});
exports.createProductZodSchema = zod_1.z.object({
    name: zod_1.z.string(),
    slug: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    metaTitle: zod_1.z.string().optional(),
    metaDescription: zod_1.z.string().optional(),
    basePrice: zod_1.z.number(),
    categories: zod_1.z.array(zod_1.z.string()).optional(),
    video: zod_1.z.string().optional(), // New field for video URL
    userManual: zod_1.z.string().optional(), // User manual PDF URL
    orderBy: zod_1.z.number().optional(),
    isFeatured: zod_1.z.boolean().optional(),
    isMenu: zod_1.z.boolean().optional(),
    isTrendy: zod_1.z.boolean().optional(),
    bulletPoints: zod_1.z.array(zod_1.z.string()).optional(), // Back to normal!
    specifications: zod_1.z.array(specificationSchema).optional(), // Back to normal!
    faqs: zod_1.z.array(faqSchema).optional(),
    variations: zod_1.z.array(productVariationSchema).min(1, "At least one variation is required"),
});
exports.updateProductZodSchema = zod_1.z.object({
    name: zod_1.z.string().optional(),
    slug: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
    metaTitle: zod_1.z.string().optional(),
    metaDescription: zod_1.z.string().optional(),
    basePrice: zod_1.z.number().optional(),
    categories: zod_1.z.array(zod_1.z.string()).optional(),
    video: zod_1.z.string().optional(),
    userManual: zod_1.z.string().optional(),
    deleteManual: zod_1.z.boolean().optional(),
    isFeatured: zod_1.z.boolean().optional(),
    orderBy: zod_1.z.number().optional(),
    deleteImages: zod_1.z.array(zod_1.z.string()).optional(),
    isMenu: zod_1.z.boolean().optional(),
    isTrendy: zod_1.z.boolean().optional(),
    bulletPoints: zod_1.z.array(zod_1.z.string()).optional(),
    specifications: zod_1.z.array(specificationSchema).optional(),
    faqs: zod_1.z.array(faqSchema).optional(),
    variations: zod_1.z.array(productVariationSchema).min(1, "At least one variation is required").optional(),
});

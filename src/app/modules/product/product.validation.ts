import { z } from "zod";

const productVariationSchema = z.object({
    size: z.string().optional(),
    color: z.string().optional(),
    stock: z.number().min(0),
    price: z.number().optional(),
});

const specificationSchema = z.object({
    name: z.string(),
    value: z.string(),
});

const faqSchema = z.object({
    question: z.string().min(1, "Question is required"),
    answer: z.string().min(1, "Answer is required"),
});

export const createProductZodSchema = z.object({
    name: z.string(),
    slug: z.string(),
    description: z.string().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    basePrice: z.number(),
    categories: z.array(z.string()).optional(),
    video: z.string().optional(), // New field for video URL
    userManual: z.string().optional(), // User manual PDF URL
    orderBy: z.number().optional(),
    isFeatured: z.boolean().optional(),
    isMenu: z.boolean().optional(),
    isTrendy: z.boolean().optional(),
    bulletPoints: z.array(z.string()).optional(), // Back to normal!
    specifications: z.array(specificationSchema).optional(), // Back to normal!
    faqs: z.array(faqSchema).optional(),
    variations: z.array(productVariationSchema).min(1, "At least one variation is required"),
});

export const updateProductZodSchema = z.object({
    name: z.string().optional(),
    slug: z.string().optional(),
    description: z.string().optional(),
    metaTitle: z.string().optional(),
    metaDescription: z.string().optional(),
    basePrice: z.number().optional(), 
    categories: z.array(z.string()).optional(),
    video: z.string().optional(),
    userManual: z.string().optional(),
    deleteManual: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    orderBy: z.number().optional(),
    deleteImages: z.array(z.string()).optional(), 
    isMenu: z.boolean().optional(),
    isTrendy: z.boolean().optional(),
    bulletPoints: z.array(z.string()).optional(),
    specifications: z.array(specificationSchema).optional(),
    faqs: z.array(faqSchema).optional(),
    variations: z.array(productVariationSchema).min(1, "At least one variation is required").optional(),
});
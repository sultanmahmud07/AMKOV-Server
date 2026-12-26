"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const mongoose_1 = require("mongoose");
const productVariationSchema = new mongoose_1.Schema({
    size: { type: String },
    color: { type: String },
    stock: { type: Number, required: true, default: 0 },
    price: { type: Number },
}, { _id: false });
const specificationSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    value: { type: String, required: true }
}, { _id: false });
const productFaqSchema = new mongoose_1.Schema({
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
}, { _id: false });
const productSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    bulletPoints: { type: [String], default: [] },
    description: { type: String }, // Stores your HTML string
    metaTitle: { type: String },
    metaDescription: { type: String },
    specifications: { type: [specificationSchema], default: [] },
    faqs: { type: [productFaqSchema], default: [] },
    images: { type: [String], default: [] },
    video: { type: String }, // Store the video URL directly
    userManual: { type: String }, // Store the user manual PDF URL directly
    deleteImages: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false },
    isMenu: { type: Boolean },
    isTrendy: { type: Boolean },
    featureImages: { type: [String], default: [] },
    basePrice: { type: Number, required: true },
    variations: [productVariationSchema],
    categories: [{
            type: mongoose_1.Schema.Types.ObjectId,
            ref: "Category"
        }],
    orderBy: {
        type: Number,
        default: 9999 // Give un-ordered products a high number so they fall to the bottom
    },
}, { timestamps: true });
exports.Product = (0, mongoose_1.model)("Product", productSchema);

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DistributorApplication = void 0;
const mongoose_1 = require("mongoose");
const distributorApplicationSchema = new mongoose_1.Schema({
    company: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    workEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    country: { type: String, required: true, trim: true },
    channel: { type: String, required: true, trim: true },
    selectedCategories: { type: [String], default: [] },
    products: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: "Product",
        },
    ],
    estimatedQuantity: { type: String, required: true, trim: true },
    deliveryNeed: { type: String, required: true, trim: true },
    consent: { type: Boolean, required: true, default: true },
    status: {
        type: String,
        enum: ["PENDING", "REVIEWED", "APPROVED", "REJECTED"],
        default: "PENDING",
    },
    adminNotes: { type: String, trim: true, default: "" },
}, { timestamps: true });
exports.DistributorApplication = (0, mongoose_1.model)("DistributorApplication", distributorApplicationSchema);

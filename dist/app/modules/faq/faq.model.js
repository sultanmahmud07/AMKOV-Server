"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Faq = void 0;
const mongoose_1 = require("mongoose");
const FaqSchema = new mongoose_1.Schema({
    title: {
        type: String,
        required: [true, "FAQ title is required"],
        trim: true
    },
    description: {
        type: String,
        required: [true, "FAQ description is required"],
        trim: true
    }
}, {
    timestamps: true
});
exports.Faq = (0, mongoose_1.model)("Faq", FaqSchema);

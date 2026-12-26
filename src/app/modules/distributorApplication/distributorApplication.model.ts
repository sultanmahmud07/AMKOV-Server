import { model, Schema } from "mongoose";
import { IDistributorApplication } from "./distributorApplication.interface";

const distributorApplicationSchema = new Schema<IDistributorApplication>(
  {
    company: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    workEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    country: { type: String, required: true, trim: true },
    channel: { type: String, required: true, trim: true },
    selectedCategories: { type: [String], default: [] },
    products: [
      {
        type: Schema.Types.ObjectId,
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
  },
  { timestamps: true }
);

export const DistributorApplication = model<IDistributorApplication>(
  "DistributorApplication",
  distributorApplicationSchema
);

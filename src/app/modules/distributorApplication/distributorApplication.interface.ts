import { Types } from "mongoose";

export type TDistributorStatus = "PENDING" | "REVIEWED" | "APPROVED" | "REJECTED";

export interface IDistributorApplication {
  _id?: string;
  company: string;
  contactName: string;
  workEmail: string;
  phone?: string;
  country: string;
  channel: string;
  selectedCategories: string[];
  products?: Types.ObjectId[];
  estimatedQuantity: string;
  deliveryNeed: string;
  consent: boolean;
  status: TDistributorStatus;
  adminNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

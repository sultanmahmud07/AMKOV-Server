import { Types } from "mongoose";

export interface IProductVariation {
  size?: string;   
  color?: string;  // You will use this for "Matte Black / Silver"
  stock: number;   
  price?: number;   
}

export interface ISpecification {
  name: string;    // e.g., "Sensor Type"
  value: string;   // e.g., "CMOS"
}

export interface IProductFaq {
  question: string;
  answer: string;
}

export interface IProduct {
  name: string;
  slug: string;
  bulletPoints?: string[];      // The short list next to the camera
  description?: string;    
  metaTitle?: string;
  metaDescription?: string;
  specifications?: ISpecification[]; // Table data
  faqs?: IProductFaq[];              // Per-product FAQ items
  images?: string[];            // Main gallery images
  video?: string;               // Video URL
  userManual?: string;          // Product user manual PDF live link
  featureImages?: string[];     // Images specifically for the Features tab
  basePrice: number; 
  variations: IProductVariation[];
  categories?: Types.ObjectId[];
  deleteImages?: string[];
  deleteManual?: boolean;
  isFeatured?: boolean;
  isMenu?: boolean;
  isTrendy?: boolean;
  orderBy?: number;
  createdAt: Date;
  updatedAt: Date;
}
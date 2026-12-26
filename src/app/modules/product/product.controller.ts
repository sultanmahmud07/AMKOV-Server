/* eslint-disable @typescript-eslint/consistent-indexed-object-style */

import { Request, Response } from 'express';
import httpStatus from 'http-status-codes';
import { getCloudinaryPdfDownloadUrl, uploadProductFileToCloudinary } from '../../config/cloudinary.config';
import AppError from '../../errorHelpers/AppError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { IProduct } from './product.interface';
import { Product } from './product.model';
import { ProductService } from './product.service';

// const fixOrderDefaults = async (req: Request, res: Response) => {
//     try {
//         // Find products that still have the old 'category' field
//         const result = await Product.updateMany(
//             { category: { $exists: true, $ne: null } },
//             [
//                 // Step 1: Set the new 'categories' array using the value of the old 'category'
//                 { $set: { categories: ["$category"] } },

//                 // Step 2: Completely remove the old 'category' field to clean up the database
//                 { $unset: "category" }
//             ]
//         );

//         res.status(200).json({
//             success: true,
//             message: `Successfully migrated categories for ${result.modifiedCount} products.`,
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: "Failed to migrate categories.",
//             error
//         });
//     }
// };
const createProduct = catchAsync(async (req: Request, res: Response) => {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    const galleryFiles = files?.['images'] || [];
    const featureFiles = files?.['featureImages'] || [];
    const videoFiles = files?.['video'] || [];
    const manualFiles = files?.['userManual'] || [];

    const [uploadedImages, uploadedFeatureImages, uploadedVideo, uploadedManual] = await Promise.all([
        Promise.all(galleryFiles.map(file => uploadProductFileToCloudinary(file, "amkov/products/images", "image"))),
        Promise.all(featureFiles.map(file => uploadProductFileToCloudinary(file, "amkov/products/features", "image"))),
        videoFiles.length > 0
            ? uploadProductFileToCloudinary(videoFiles[0], "amkov/products/videos", "video")
            : Promise.resolve(undefined),
        manualFiles.length > 0
            ? uploadProductFileToCloudinary(manualFiles[0], "amkov/products/manuals", "raw")
            : Promise.resolve(undefined),
    ]);

    const payload: IProduct = {
        ...req.body,
        images: uploadedImages,
        featureImages: uploadedFeatureImages,
    };

    if (uploadedVideo) {
        payload.video = uploadedVideo;
    }
    if (uploadedManual) {
        payload.userManual = uploadedManual;
    }

    const result = await ProductService.createProduct(payload);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: 'Product created successfully',
        data: result,
    });
});

const getAllProducts = catchAsync(async (req: Request, res: Response) => {

    const query = req.query
    const result = await ProductService.getAllProducts(query as Record<string, string>);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Products retrieved successfully',
        data: result.data,
        meta: result.meta,
    });
});
const getProductShortInfo = catchAsync(async (req: Request, res: Response) => {

    const query = req.query
    const result = await ProductService.getProductShortInfo(query as Record<string, string>);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Products short info retrieved successfully',
        data: result.data,
        meta: result.meta,
    });
});
const getRelativeProducts = catchAsync(async (req: Request, res: Response) => {

    const query = req.query
    const result = await ProductService.getRelativeProducts(query as Record<string, string>);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Relative products retrieved successfully',
        data: result.data,
        meta: result.meta,
    });
});

const getSingleProduct = catchAsync(async (req: Request, res: Response) => {
    const slug = req.params.slug
    const result = await ProductService.getSingleProduct(slug);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Product retrieved successfully',
        data: result,
    });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const galleryFiles = files?.['images'] || [];
    const featureFiles = files?.['featureImages'] || [];
    const videoFiles = files?.['video'] || [];
    const manualFiles = files?.['userManual'] || [];

    // 1. Safely extract existing images from req.body (FormData can send string or array)
    let existingImages: string[] = [];
    if (req.body.images) {
        existingImages = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    let existingFeatureImages: string[] = [];
    if (req.body.featureImages) {
        existingFeatureImages = Array.isArray(req.body.featureImages) ? req.body.featureImages : [req.body.featureImages];
    }

    // 2. Upload any new files to Cloudinary in parallel
    const [uploadedImages, uploadedFeatureImages, uploadedVideo, uploadedManual] = await Promise.all([
        Promise.all(galleryFiles.map(file => uploadProductFileToCloudinary(file, "amkov/products/images", "image"))),
        Promise.all(featureFiles.map(file => uploadProductFileToCloudinary(file, "amkov/products/features", "image"))),
        videoFiles.length > 0
            ? uploadProductFileToCloudinary(videoFiles[0], "amkov/products/videos", "video")
            : Promise.resolve(undefined),
        manualFiles.length > 0
            ? uploadProductFileToCloudinary(manualFiles[0], "amkov/products/manuals", "raw")
            : Promise.resolve(undefined),
    ]);

    // 3. Use Partial<IProduct> since an update might not include every required field
    const payload: Partial<IProduct> = {
        ...req.body,
        images: [...existingImages, ...uploadedImages],
        featureImages: [...existingFeatureImages, ...uploadedFeatureImages],
    };

    // 4. Handle Video safely
    if (uploadedVideo) {
        payload.video = uploadedVideo;
    } else if (req.body.video) {
        payload.video = req.body.video;
    }

    // 5. Handle User Manual PDF safely
    if (uploadedManual) {
        payload.userManual = uploadedManual;
        payload.deleteManual = false;
    } else if (req.body.userManual && !req.body.deleteManual) {
        payload.userManual = req.body.userManual;
    }

    const result = await ProductService.updateProduct(req.params.id, payload);

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Product updated successfully',
        data: result,
    });
});
const deleteProduct = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ProductService.deleteProduct(id);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Product deleted successfully',
        data: result,
    });
});
const getProductManual = catchAsync(async (req: Request, res: Response) => {
    const { slug } = req.params;
    const isDownload = req.query.download === "1" || req.query.download === "true";

    const product = await Product.findOne({ slug }).select("slug userManual");
    if (!product || !product.userManual) {
        throw new AppError(httpStatus.NOT_FOUND, "Product user manual not found");
    }

    const fetchUrl = getCloudinaryPdfDownloadUrl(product.userManual) || product.userManual;
    const upstream = await fetch(fetchUrl);

    if (!upstream.ok) {
        throw new AppError(httpStatus.BAD_GATEWAY, "Failed to retrieve user manual PDF");
    }

    const pdfBuffer = Buffer.from(await upstream.arrayBuffer());
    const safeSlug = product.slug.replace(/[^a-z0-9-_]/gi, "-") || "product";

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
        "Content-Disposition",
        `${isDownload ? "attachment" : "inline"}; filename="${safeSlug}-user-manual.pdf"`
    );
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.status(httpStatus.OK).send(pdfBuffer);
});

export const ProductController = {
    // fixOrderDefaults,
    createProduct,
    getAllProducts,
    getProductShortInfo,
    getRelativeProducts,
    getSingleProduct,
    getProductManual,
    updateProduct,
    deleteProduct,
};
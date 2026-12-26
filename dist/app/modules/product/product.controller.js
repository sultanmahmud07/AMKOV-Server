"use strict";
/* eslint-disable @typescript-eslint/consistent-indexed-object-style */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const cloudinary_config_1 = require("../../config/cloudinary.config");
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const catchAsync_1 = require("../../utils/catchAsync");
const sendResponse_1 = require("../../utils/sendResponse");
const product_model_1 = require("./product.model");
const product_service_1 = require("./product.service");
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
const createProduct = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    const galleryFiles = (files === null || files === void 0 ? void 0 : files['images']) || [];
    const featureFiles = (files === null || files === void 0 ? void 0 : files['featureImages']) || [];
    const videoFiles = (files === null || files === void 0 ? void 0 : files['video']) || [];
    const manualFiles = (files === null || files === void 0 ? void 0 : files['userManual']) || [];
    const [uploadedImages, uploadedFeatureImages, uploadedVideo, uploadedManual] = yield Promise.all([
        Promise.all(galleryFiles.map(file => (0, cloudinary_config_1.uploadProductFileToCloudinary)(file, "amkov/products/images", "image"))),
        Promise.all(featureFiles.map(file => (0, cloudinary_config_1.uploadProductFileToCloudinary)(file, "amkov/products/features", "image"))),
        videoFiles.length > 0
            ? (0, cloudinary_config_1.uploadProductFileToCloudinary)(videoFiles[0], "amkov/products/videos", "video")
            : Promise.resolve(undefined),
        manualFiles.length > 0
            ? (0, cloudinary_config_1.uploadProductFileToCloudinary)(manualFiles[0], "amkov/products/manuals", "raw")
            : Promise.resolve(undefined),
    ]);
    const payload = Object.assign(Object.assign({}, req.body), { images: uploadedImages, featureImages: uploadedFeatureImages });
    if (uploadedVideo) {
        payload.video = uploadedVideo;
    }
    if (uploadedManual) {
        payload.userManual = uploadedManual;
    }
    const result = yield product_service_1.ProductService.createProduct(payload);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 201,
        success: true,
        message: 'Product created successfully',
        data: result,
    });
}));
const getAllProducts = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query;
    const result = yield product_service_1.ProductService.getAllProducts(query);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Products retrieved successfully',
        data: result.data,
        meta: result.meta,
    });
}));
const getProductShortInfo = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query;
    const result = yield product_service_1.ProductService.getProductShortInfo(query);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Products short info retrieved successfully',
        data: result.data,
        meta: result.meta,
    });
}));
const getRelativeProducts = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query;
    const result = yield product_service_1.ProductService.getRelativeProducts(query);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Relative products retrieved successfully',
        data: result.data,
        meta: result.meta,
    });
}));
const getSingleProduct = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const slug = req.params.slug;
    const result = yield product_service_1.ProductService.getSingleProduct(slug);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Product retrieved successfully',
        data: result,
    });
}));
const updateProduct = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    const galleryFiles = (files === null || files === void 0 ? void 0 : files['images']) || [];
    const featureFiles = (files === null || files === void 0 ? void 0 : files['featureImages']) || [];
    const videoFiles = (files === null || files === void 0 ? void 0 : files['video']) || [];
    const manualFiles = (files === null || files === void 0 ? void 0 : files['userManual']) || [];
    // 1. Safely extract existing images from req.body (FormData can send string or array)
    let existingImages = [];
    if (req.body.images) {
        existingImages = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }
    let existingFeatureImages = [];
    if (req.body.featureImages) {
        existingFeatureImages = Array.isArray(req.body.featureImages) ? req.body.featureImages : [req.body.featureImages];
    }
    // 2. Upload any new files to Cloudinary in parallel
    const [uploadedImages, uploadedFeatureImages, uploadedVideo, uploadedManual] = yield Promise.all([
        Promise.all(galleryFiles.map(file => (0, cloudinary_config_1.uploadProductFileToCloudinary)(file, "amkov/products/images", "image"))),
        Promise.all(featureFiles.map(file => (0, cloudinary_config_1.uploadProductFileToCloudinary)(file, "amkov/products/features", "image"))),
        videoFiles.length > 0
            ? (0, cloudinary_config_1.uploadProductFileToCloudinary)(videoFiles[0], "amkov/products/videos", "video")
            : Promise.resolve(undefined),
        manualFiles.length > 0
            ? (0, cloudinary_config_1.uploadProductFileToCloudinary)(manualFiles[0], "amkov/products/manuals", "raw")
            : Promise.resolve(undefined),
    ]);
    // 3. Use Partial<IProduct> since an update might not include every required field
    const payload = Object.assign(Object.assign({}, req.body), { images: [...existingImages, ...uploadedImages], featureImages: [...existingFeatureImages, ...uploadedFeatureImages] });
    // 4. Handle Video safely
    if (uploadedVideo) {
        payload.video = uploadedVideo;
    }
    else if (req.body.video) {
        payload.video = req.body.video;
    }
    // 5. Handle User Manual PDF safely
    if (uploadedManual) {
        payload.userManual = uploadedManual;
        payload.deleteManual = false;
    }
    else if (req.body.userManual && !req.body.deleteManual) {
        payload.userManual = req.body.userManual;
    }
    const result = yield product_service_1.ProductService.updateProduct(req.params.id, payload);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Product updated successfully',
        data: result,
    });
}));
const deleteProduct = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield product_service_1.ProductService.deleteProduct(id);
    (0, sendResponse_1.sendResponse)(res, {
        statusCode: 200,
        success: true,
        message: 'Product deleted successfully',
        data: result,
    });
}));
const getProductManual = (0, catchAsync_1.catchAsync)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { slug } = req.params;
    const isDownload = req.query.download === "1" || req.query.download === "true";
    const product = yield product_model_1.Product.findOne({ slug }).select("slug userManual");
    if (!product || !product.userManual) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Product user manual not found");
    }
    const fetchUrl = (0, cloudinary_config_1.getCloudinaryPdfDownloadUrl)(product.userManual) || product.userManual;
    const upstream = yield fetch(fetchUrl);
    if (!upstream.ok) {
        throw new AppError_1.default(http_status_codes_1.default.BAD_GATEWAY, "Failed to retrieve user manual PDF");
    }
    const pdfBuffer = Buffer.from(yield upstream.arrayBuffer());
    const safeSlug = product.slug.replace(/[^a-z0-9-_]/gi, "-") || "product";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${isDownload ? "attachment" : "inline"}; filename="${safeSlug}-user-manual.pdf"`);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.status(http_status_codes_1.default.OK).send(pdfBuffer);
}));
exports.ProductController = {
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

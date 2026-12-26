"use strict";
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
exports.cloudinaryUpload = exports.getCloudinaryPdfDownloadUrl = exports.deleteImageFromCLoudinary = exports.uploadProductFileToCloudinary = exports.uploadBufferToCloudinary = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const cloudinary_1 = require("cloudinary");
const AppError_1 = __importDefault(require("../errorHelpers/AppError"));
const env_1 = require("./env");
cloudinary_1.v2.config({
    cloud_name: env_1.envVars.CLOUDINARY.CLOUDINARY_CLOUD_NAME,
    api_key: env_1.envVars.CLOUDINARY.CLOUDINARY_API_KEY,
    api_secret: env_1.envVars.CLOUDINARY.CLOUDINARY_API_SECRET
});
const sanitizeBaseName = (fileName) => {
    const baseName = fileName.replace(/\.[^/.]+$/, "");
    return baseName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-_]/g, "") || "file";
};
const uploadBufferToCloudinary = (buffer, fileName, options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        return new Promise((resolve, reject) => {
            var _a, _b, _c;
            const folder = (_a = options === null || options === void 0 ? void 0 : options.folder) !== null && _a !== void 0 ? _a : "pdf";
            const resourceType = (_b = options === null || options === void 0 ? void 0 : options.resourceType) !== null && _b !== void 0 ? _b : "auto";
            const safeBase = sanitizeBaseName(fileName);
            const public_id = (_c = options === null || options === void 0 ? void 0 : options.publicId) !== null && _c !== void 0 ? _c : `${safeBase}-${Date.now()}`;
            cloudinary_1.v2.uploader.upload_stream({
                resource_type: resourceType,
                public_id: folder === "pdf" && !(options === null || options === void 0 ? void 0 : options.folder) ? `pdf/${public_id}` : public_id,
                folder
            }, (error, result) => {
                if (error) {
                    return reject(error);
                }
                resolve(result);
            }).end(buffer);
        });
    }
    catch (error) {
        // eslint-disable-next-line no-console
        console.log(error);
        throw new AppError_1.default(401, `Error uploading file ${error.message}`);
    }
});
exports.uploadBufferToCloudinary = uploadBufferToCloudinary;
const uploadProductFileToCloudinary = (file_1, folder_1, ...args_1) => __awaiter(void 0, [file_1, folder_1, ...args_1], void 0, function* (file, folder, resourceType = "image") {
    var _a;
    const safeBase = sanitizeBaseName(file.originalname || "asset");
    const ext = ((_a = file.originalname) === null || _a === void 0 ? void 0 : _a.includes("."))
        ? file.originalname.substring(file.originalname.lastIndexOf(".")).toLowerCase()
        : "";
    const publicId = resourceType === "raw"
        ? `${safeBase}-${Date.now()}${ext || ".pdf"}`
        : `${safeBase}-${Date.now()}`;
    const result = yield (0, exports.uploadBufferToCloudinary)(file.buffer, file.originalname, {
        folder,
        resourceType,
        publicId,
    });
    if (!(result === null || result === void 0 ? void 0 : result.secure_url)) {
        throw new AppError_1.default(500, "Failed to upload file to Cloudinary");
    }
    return result.secure_url;
});
exports.uploadProductFileToCloudinary = uploadProductFileToCloudinary;
const deleteImageFromCLoudinary = (url) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let resourceType = "image";
        if (url.includes("/video/upload/")) {
            resourceType = "video";
        }
        else if (url.includes("/raw/upload/")) {
            resourceType = "raw";
        }
        const regex = /\/v\d+\/(.+?)(?:\.(jpg|jpeg|png|gif|webp|avif|svg|mp4|webm|ogg|mov))?$/i;
        const match = url.match(regex);
        if (match && match[1]) {
            const public_id = resourceType === "raw"
                ? url.split(/\/v\d+\//)[1]
                : match[1];
            if (public_id) {
                yield cloudinary_1.v2.uploader.destroy(public_id, { resource_type: resourceType });
                // eslint-disable-next-line no-console
                console.log(`File ${public_id} (${resourceType}) is deleted from cloudinary`);
            }
        }
    }
    catch (error) {
        throw new AppError_1.default(401, "Cloudinary file deletion failed", error.message);
    }
});
exports.deleteImageFromCLoudinary = deleteImageFromCLoudinary;
const getCloudinaryPdfDownloadUrl = (url) => {
    if (!url || !url.includes("res.cloudinary.com")) {
        return null;
    }
    const match = url.match(/\/(raw|image)\/upload\/(?:v\d+\/)?(.+)$/i);
    if (!match) {
        return null;
    }
    const resourceType = match[1].toLowerCase();
    const pathAfterUpload = decodeURIComponent(match[2].split("?")[0]);
    if (resourceType === "raw") {
        return cloudinary_1.v2.utils.private_download_url(pathAfterUpload, "", {
            resource_type: "raw",
            type: "upload",
        });
    }
    const extMatch = pathAfterUpload.match(/^(.*)\.([a-z0-9]+)$/i);
    const publicId = extMatch ? extMatch[1] : pathAfterUpload;
    const format = extMatch ? extMatch[2] : "pdf";
    return cloudinary_1.v2.utils.private_download_url(publicId, format, {
        resource_type: "image",
        type: "upload",
    });
};
exports.getCloudinaryPdfDownloadUrl = getCloudinaryPdfDownloadUrl;
exports.cloudinaryUpload = cloudinary_1.v2;

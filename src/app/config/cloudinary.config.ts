/* eslint-disable @typescript-eslint/no-explicit-any */
import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import AppError from "../errorHelpers/AppError";
import { envVars } from "./env";

cloudinary.config({
    cloud_name: envVars.CLOUDINARY.CLOUDINARY_CLOUD_NAME,
    api_key: envVars.CLOUDINARY.CLOUDINARY_API_KEY,
    api_secret: envVars.CLOUDINARY.CLOUDINARY_API_SECRET
})

interface CloudinaryUploadOptions {
    folder?: string;
    resourceType?: "auto" | "image" | "video" | "raw";
    publicId?: string;
}

const sanitizeBaseName = (fileName: string) => {
    const baseName = fileName.replace(/\.[^/.]+$/, "");
    return baseName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-_]/g, "") || "file";
};

export const uploadBufferToCloudinary = async (
    buffer: Buffer,
    fileName: string,
    options?: CloudinaryUploadOptions
): Promise<UploadApiResponse | undefined> => {
    try {
        return new Promise((resolve, reject) => {
            const folder = options?.folder ?? "pdf";
            const resourceType = options?.resourceType ?? "auto";
            const safeBase = sanitizeBaseName(fileName);
            const public_id = options?.publicId ?? `${safeBase}-${Date.now()}`;

            cloudinary.uploader.upload_stream(
                {
                    resource_type: resourceType,
                    public_id: folder === "pdf" && !options?.folder ? `pdf/${public_id}` : public_id,
                    folder
                },
                (error, result) => {
                    if (error) {
                        return reject(error);
                    }
                    resolve(result)
                }
            ).end(buffer)
        })

    } catch (error: any) {
        // eslint-disable-next-line no-console
        console.log(error);
        throw new AppError(401, `Error uploading file ${error.message}`)
    }
}

export const uploadProductFileToCloudinary = async (
    file: Express.Multer.File,
    folder: string,
    resourceType: "auto" | "image" | "video" | "raw" = "image"
): Promise<string> => {
    const safeBase = sanitizeBaseName(file.originalname || "asset");
    const ext = file.originalname?.includes(".")
        ? file.originalname.substring(file.originalname.lastIndexOf(".")).toLowerCase()
        : "";
    const publicId =
        resourceType === "raw"
            ? `${safeBase}-${Date.now()}${ext || ".pdf"}`
            : `${safeBase}-${Date.now()}`;

    const result = await uploadBufferToCloudinary(file.buffer, file.originalname, {
        folder,
        resourceType,
        publicId,
    });

    if (!result?.secure_url) {
        throw new AppError(500, "Failed to upload file to Cloudinary");
    }

    return result.secure_url;
};

export const deleteImageFromCLoudinary = async (url: string) => {
    try {
        let resourceType: "image" | "video" | "raw" = "image";
        if (url.includes("/video/upload/")) {
            resourceType = "video";
        } else if (url.includes("/raw/upload/")) {
            resourceType = "raw";
        }

        const regex = /\/v\d+\/(.+?)(?:\.(jpg|jpeg|png|gif|webp|avif|svg|mp4|webm|ogg|mov))?$/i;
        const match = url.match(regex);
        if (match && match[1]) {
            const public_id = resourceType === "raw"
                ? url.split(/\/v\d+\//)[1]
                : match[1];
            if (public_id) {
                await cloudinary.uploader.destroy(public_id, { resource_type: resourceType });
                // eslint-disable-next-line no-console
                console.log(`File ${public_id} (${resourceType}) is deleted from cloudinary`);
            }
        }
    } catch (error: any) {
        throw new AppError(401, "Cloudinary file deletion failed", error.message)
    }
}

export const getCloudinaryPdfDownloadUrl = (url: string): string | null => {
    if (!url || !url.includes("res.cloudinary.com")) {
        return null;
    }

    const match = url.match(/\/(raw|image)\/upload\/(?:v\d+\/)?(.+)$/i);
    if (!match) {
        return null;
    }

    const resourceType = match[1].toLowerCase() as "raw" | "image";
    const pathAfterUpload = decodeURIComponent(match[2].split("?")[0]);

    if (resourceType === "raw") {
        return cloudinary.utils.private_download_url(pathAfterUpload, "", {
            resource_type: "raw",
            type: "upload",
        });
    }

    const extMatch = pathAfterUpload.match(/^(.*)\.([a-z0-9]+)$/i);
    const publicId = extMatch ? extMatch[1] : pathAfterUpload;
    const format = extMatch ? extMatch[2] : "pdf";

    return cloudinary.utils.private_download_url(publicId, format, {
        resource_type: "image",
        type: "upload",
    });
};

export const cloudinaryUpload = cloudinary

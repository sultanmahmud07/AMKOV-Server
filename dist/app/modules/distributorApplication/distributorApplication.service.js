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
exports.DistributorApplicationService = void 0;
/* eslint-disable no-console */
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const env_1 = require("../../config/env");
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const QueryBuilder_1 = require("../../utils/QueryBuilder");
const sendEmail_1 = require("../../utils/sendEmail");
const user_interface_1 = require("../user/user.interface");
const user_model_1 = require("../user/user.model");
const distributorApplication_constant_1 = require("./distributorApplication.constant");
const distributorApplication_model_1 = require("./distributorApplication.model");
const getAdminNotificationRecipients = () => __awaiter(void 0, void 0, void 0, function* () {
    const recipients = new Set();
    if (process.env.ADMIN_NOTIFICATION_EMAIL) {
        process.env.ADMIN_NOTIFICATION_EMAIL.split(",")
            .map((email) => email.trim())
            .filter(Boolean)
            .forEach((email) => recipients.add(email));
    }
    const adminUsers = yield user_model_1.User.find({
        role: { $in: [user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN] },
        isDeleted: { $ne: true },
    })
        .select("email")
        .lean();
    adminUsers.forEach((admin) => {
        if (admin.email && admin.email !== "super@gmail.com") {
            recipients.add(admin.email);
        }
    });
    if (env_1.envVars.EMAIL_SENDER.SMTP_USER) {
        recipients.add(env_1.envVars.EMAIL_SENDER.SMTP_USER);
    }
    if (recipients.size === 0 &&
        env_1.envVars.SUPER_ADMIN_EMAIL &&
        env_1.envVars.SUPER_ADMIN_EMAIL !== "super@gmail.com") {
        recipients.add(env_1.envVars.SUPER_ADMIN_EMAIL);
    }
    return Array.from(recipients);
});
const createApplication = (data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const created = yield distributorApplication_model_1.DistributorApplication.create(data);
    const populated = yield distributorApplication_model_1.DistributorApplication.findById(created._id).populate({
        path: "products",
        select: "name slug images basePrice",
    });
    // Notify admin via email without failing the submission if SMTP is unavailable
    try {
        const recipients = yield getAdminNotificationRecipients();
        if (recipients.length > 0 && populated) {
            const productNames = Array.isArray(populated.products)
                ? populated.products
                    .map((item) => (typeof item === "object" && item !== null && "name" in item ? String(item.name) : ""))
                    .filter(Boolean)
                : [];
            yield (0, sendEmail_1.sendEmail)({
                to: recipients.join(", "),
                subject: `New Distributor Application: ${populated.company} (${populated.country})`,
                templateName: "distributorNotification",
                templateData: {
                    company: populated.company,
                    contactName: populated.contactName,
                    workEmail: populated.workEmail,
                    phone: populated.phone || "Not provided",
                    country: populated.country,
                    channel: populated.channel,
                    selectedCategories: ((_a = populated.selectedCategories) === null || _a === void 0 ? void 0 : _a.length) > 0
                        ? populated.selectedCategories.join(", ")
                        : "None selected",
                    productNames: productNames.length > 0 ? productNames.join(", ") : "None selected",
                    estimatedQuantity: populated.estimatedQuantity,
                    deliveryNeed: populated.deliveryNeed,
                    submittedAt: new Date(populated.createdAt || Date.now()).toUTCString(),
                },
            });
        }
    }
    catch (err) {
        console.error("Failed to send distributor notification email:", err);
    }
    return populated || created;
});
const getAllApplications = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const queryObj = Object.assign({}, query);
    if (!queryObj.sort) {
        queryObj.sort = "-createdAt";
    }
    const queryBuilder = new QueryBuilder_1.QueryBuilder(distributorApplication_model_1.DistributorApplication.find().populate({
        path: "products",
        select: "name slug images basePrice",
    }), queryObj);
    const applicationsQuery = queryBuilder
        .search(distributorApplication_constant_1.distributorSearchableFields)
        .filter()
        .sort()
        .fields()
        .paginate();
    const [data, meta] = yield Promise.all([
        applicationsQuery.build(),
        queryBuilder.getMeta(),
    ]);
    return {
        data,
        meta,
    };
});
const getSingleApplication = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const application = yield distributorApplication_model_1.DistributorApplication.findById(id).populate({
        path: "products",
        select: "name slug images basePrice",
    });
    if (!application) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Distributor application not found");
    }
    return {
        data: application,
    };
});
const updateApplication = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield distributorApplication_model_1.DistributorApplication.findById(id);
    if (!existing) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Distributor application not found");
    }
    const updated = yield distributorApplication_model_1.DistributorApplication.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    }).populate({
        path: "products",
        select: "name slug images basePrice",
    });
    return updated;
});
const deleteApplication = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield distributorApplication_model_1.DistributorApplication.findById(id);
    if (!existing) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Distributor application not found");
    }
    yield distributorApplication_model_1.DistributorApplication.findByIdAndDelete(id);
    return { data: id };
});
exports.DistributorApplicationService = {
    createApplication,
    getAllApplications,
    getSingleApplication,
    updateApplication,
    deleteApplication,
};

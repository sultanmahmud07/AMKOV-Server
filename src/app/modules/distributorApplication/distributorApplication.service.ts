/* eslint-disable no-console */
import httpStatus from "http-status-codes";
import { envVars } from "../../config/env";
import AppError from "../../errorHelpers/AppError";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { sendEmail } from "../../utils/sendEmail";
import { Role } from "../user/user.interface";
import { User } from "../user/user.model";
import { distributorSearchableFields } from "./distributorApplication.constant";
import { IDistributorApplication } from "./distributorApplication.interface";
import { DistributorApplication } from "./distributorApplication.model";

const getAdminNotificationRecipients = async (): Promise<string[]> => {
  const recipients = new Set<string>();

  if (process.env.ADMIN_NOTIFICATION_EMAIL) {
    process.env.ADMIN_NOTIFICATION_EMAIL.split(",")
      .map((email) => email.trim())
      .filter(Boolean)
      .forEach((email) => recipients.add(email));
  }

  const adminUsers = await User.find({
    role: { $in: [Role.ADMIN, Role.SUPER_ADMIN] },
    isDeleted: { $ne: true },
  })
    .select("email")
    .lean();

  adminUsers.forEach((admin) => {
    if (admin.email && admin.email !== "super@gmail.com") {
      recipients.add(admin.email);
    }
  });

  if (envVars.EMAIL_SENDER.SMTP_USER) {
    recipients.add(envVars.EMAIL_SENDER.SMTP_USER);
  }

  if (
    recipients.size === 0 &&
    envVars.SUPER_ADMIN_EMAIL &&
    envVars.SUPER_ADMIN_EMAIL !== "super@gmail.com"
  ) {
    recipients.add(envVars.SUPER_ADMIN_EMAIL);
  }

  return Array.from(recipients);
};

const createApplication = async (data: Partial<IDistributorApplication>) => {
  const created = await DistributorApplication.create(data);
  const populated = await DistributorApplication.findById(created._id).populate({
    path: "products",
    select: "name slug images basePrice",
  });

  // Notify admin via email without failing the submission if SMTP is unavailable
  try {
    const recipients = await getAdminNotificationRecipients();
    if (recipients.length > 0 && populated) {
      const productNames = Array.isArray(populated.products)
        ? populated.products
            .map((item) => (typeof item === "object" && item !== null && "name" in item ? String(item.name) : ""))
            .filter(Boolean)
        : [];

      await sendEmail({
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
          selectedCategories:
            populated.selectedCategories?.length > 0
              ? populated.selectedCategories.join(", ")
              : "None selected",
          productNames:
            productNames.length > 0 ? productNames.join(", ") : "None selected",
          estimatedQuantity: populated.estimatedQuantity,
          deliveryNeed: populated.deliveryNeed,
          submittedAt: new Date(populated.createdAt || Date.now()).toUTCString(),
        },
      });
    }
  } catch (err) {
    console.error("Failed to send distributor notification email:", err);
  }

  return populated || created;
};

const getAllApplications = async (query: Record<string, string>) => {
  const queryObj = { ...query };
  if (!queryObj.sort) {
    queryObj.sort = "-createdAt";
  }

  const queryBuilder = new QueryBuilder(
    DistributorApplication.find().populate({
      path: "products",
      select: "name slug images basePrice",
    }),
    queryObj
  );

  const applicationsQuery = queryBuilder
    .search(distributorSearchableFields)
    .filter()
    .sort()
    .fields()
    .paginate();

  const [data, meta] = await Promise.all([
    applicationsQuery.build(),
    queryBuilder.getMeta(),
  ]);

  return {
    data,
    meta,
  };
};

const getSingleApplication = async (id: string) => {
  const application = await DistributorApplication.findById(id).populate({
    path: "products",
    select: "name slug images basePrice",
  });

  if (!application) {
    throw new AppError(httpStatus.NOT_FOUND, "Distributor application not found");
  }

  return {
    data: application,
  };
};

const updateApplication = async (
  id: string,
  payload: Partial<Pick<IDistributorApplication, "status" | "adminNotes">>
) => {
  const existing = await DistributorApplication.findById(id);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Distributor application not found");
  }

  const updated = await DistributorApplication.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).populate({
    path: "products",
    select: "name slug images basePrice",
  });

  return updated;
};

const deleteApplication = async (id: string) => {
  const existing = await DistributorApplication.findById(id);
  if (!existing) {
    throw new AppError(httpStatus.NOT_FOUND, "Distributor application not found");
  }

  await DistributorApplication.findByIdAndDelete(id);
  return { data: id };
};

export const DistributorApplicationService = {
  createApplication,
  getAllApplications,
  getSingleApplication,
  updateApplication,
  deleteApplication,
};

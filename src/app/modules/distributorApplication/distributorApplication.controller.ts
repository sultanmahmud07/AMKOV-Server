import { Request, Response } from "express";
import httpStatus from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { DistributorApplicationService } from "./distributorApplication.service";

const createApplication = catchAsync(async (req: Request, res: Response) => {
  const result = await DistributorApplicationService.createApplication(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Distributor application submitted successfully",
    data: result,
  });
});

const getAllApplications = catchAsync(async (req: Request, res: Response) => {
  const result = await DistributorApplicationService.getAllApplications(
    req.query as Record<string, string>
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Distributor applications retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const getSingleApplication = catchAsync(async (req: Request, res: Response) => {
  const result = await DistributorApplicationService.getSingleApplication(req.params.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Distributor application retrieved successfully",
    data: result.data,
  });
});

const updateApplication = catchAsync(async (req: Request, res: Response) => {
  const result = await DistributorApplicationService.updateApplication(
    req.params.id,
    req.body
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Distributor application updated successfully",
    data: result,
  });
});

const deleteApplication = catchAsync(async (req: Request, res: Response) => {
  const result = await DistributorApplicationService.deleteApplication(req.params.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Distributor application deleted successfully",
    data: result.data,
  });
});

export const DistributorApplicationController = {
  createApplication,
  getAllApplications,
  getSingleApplication,
  updateApplication,
  deleteApplication,
};

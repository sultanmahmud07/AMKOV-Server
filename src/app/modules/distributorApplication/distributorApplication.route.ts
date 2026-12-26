import { Router } from "express";
import { checkAuth } from "../../middlewares/checkAuth";
import { validateRequest } from "../../middlewares/validateRequest";
import { Role } from "../user/user.interface";
import { DistributorApplicationController } from "./distributorApplication.controller";
import {
  createDistributorApplicationZodSchema,
  updateDistributorApplicationZodSchema,
} from "./distributorApplication.validation";

const router = Router();

router.post(
  "/create",
  validateRequest(createDistributorApplicationZodSchema),
  DistributorApplicationController.createApplication
);

router.get(
  "/",
  checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
  DistributorApplicationController.getAllApplications
);

router.get(
  "/:id",
  checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
  DistributorApplicationController.getSingleApplication
);

router.patch(
  "/:id",
  checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(updateDistributorApplicationZodSchema),
  DistributorApplicationController.updateApplication
);

router.delete(
  "/:id",
  checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
  DistributorApplicationController.deleteApplication
);

export const DistributorApplicationRoutes = router;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaqRoutes = void 0;
const express_1 = require("express");
const checkAuth_1 = require("../../middlewares/checkAuth");
const validateRequest_1 = require("../../middlewares/validateRequest");
const user_interface_1 = require("../user/user.interface"); // Adjust path if necessary
const faq_controller_1 = require("./faq.controller");
const faq_validation_1 = require("./faq.validation");
const router = (0, express_1.Router)();
// PUBLIC: Fetch all FAQs for the frontend accordion display
router.get("/", faq_controller_1.FaqController.getAllFaqs);
router.get("/:id", faq_controller_1.FaqController.getSingleFaq);
// ADMIN ONLY: Manage the FAQs
router.post("/create", (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), (0, validateRequest_1.validateRequest)(faq_validation_1.createFaqSchema), faq_controller_1.FaqController.createFaq);
router.patch("/:id", (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), (0, validateRequest_1.validateRequest)(faq_validation_1.updateFaqSchema), faq_controller_1.FaqController.updateFaq);
router.delete("/:id", (0, checkAuth_1.checkAuth)(user_interface_1.Role.ADMIN, user_interface_1.Role.SUPER_ADMIN), faq_controller_1.FaqController.deleteFaq);
exports.FaqRoutes = router;

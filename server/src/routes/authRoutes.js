import { Router } from "express";
import { body } from "express-validator";
import {
  register,
  login,
  me,
  updateProfile,
  changePassword
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

const emailRule = body("email").isEmail().withMessage("Enter a valid email").normalizeEmail();
const nameRule = body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be 2–60 characters");
const passwordRule = body("password").isLength({ min: 8 }).withMessage("Password must contain at least 8 characters");

router.post("/register", [nameRule, emailRule, passwordRule, validate], register);

router.post(
  "/login",
  [emailRule, body("password").notEmpty().withMessage("Password is required"), validate],
  login
);

router.get("/me", protect, me);

router.patch("/profile", protect, [nameRule, validate], updateProfile);

router.patch(
  "/password",
  protect,
  [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword").isLength({ min: 8 }).withMessage("New password must contain at least 8 characters"),
    validate
  ],
  changePassword
);

export default router;

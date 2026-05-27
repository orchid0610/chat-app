import express from "express";
import { register, login } from "../controllers/authController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validate } from "../middleware/validate.js";
import { registerValidation, loginValidation } from "../validation/authValidation.js";

const router = express.Router();

router.post("/register", validate(registerValidation), asyncHandler(register));
router.post("/login", validate(loginValidation), asyncHandler(login));

export default router;

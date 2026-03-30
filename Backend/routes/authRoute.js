import express from "express";
import {
  loginUser,
  registerUser,
  getUserDetails,
} from "../controller/authController.js";
import { registerValidation } from "../middleware/validationMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", registerValidation, registerUser);
router.post("/login", loginUser);
router.get("/userDetails", protect, getUserDetails);

export default router;

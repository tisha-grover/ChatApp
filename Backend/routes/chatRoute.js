import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getUserMessages,
  sendMessage,
  updateMessage,
  deleteMessage,
  getAllUsers,
} from "../controller/chatController.js";

const router = express.Router();

//  get all users except logged-in user
router.get("/", protect, getAllUsers);

//  get chat history
router.get("/:receiverId", protect, getUserMessages);

//  send message
router.post("/", protect, sendMessage);

//  update message
router.put("/", protect, updateMessage);

//  delete message
router.patch("/", protect, deleteMessage);

export default router;

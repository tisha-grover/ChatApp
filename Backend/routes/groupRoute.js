import express from "express";
import {
  createGroup,
  getGroups,
  addMember,
  removeMember,
  leaveGroup,
  joinGroup,
} from "../controller/groupController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  getGroupMessages,
  sendGroupMessage,
} from "../controller/groupMessageController.js";

const router = express.Router();

// Group Messages
router.get("/messages/:groupId", protect, getGroupMessages);
router.post("/messages", protect, sendGroupMessage);

// Group
router.post("/", protect, createGroup);
router.get("/", protect, getGroups);
router.post("/join", protect, joinGroup);

// Members
router.post("/member", protect, addMember);
router.delete("/member", protect, removeMember);

// Leave
router.post("/leave", protect, leaveGroup);

export default router;

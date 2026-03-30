import mongoose from "mongoose";
import * as groupMessageService from "../services/groupMessageServices.js";
import Group from "../models/groupModel.js";

// helper
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET GROUP MESSAGES
export const getGroupMessages = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { page = 0, limit = 50 } = req.query;

    if (!isValidId(groupId)) {
      return res.status(400).json({ message: "Invalid groupId" });
    }

    const messages = await groupMessageService.getMessages({
      groupId,
      page,
      limit,
    });

    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// SEND GROUP MESSAGE
export const sendGroupMessage = async (req, res) => {
  try {
    const { groupId, text, replyTo } = req.body;

    if (!isValidId(groupId)) {
      return res.status(400).json({ message: "Invalid groupId" });
    }

    if (!text?.trim()) {
      return res.status(400).json({ message: "Message required" });
    }

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (
      !group.isPublic &&
      !group.members.some((m) => m.toString() === req.user._id.toString())
    ) {
      return res.status(403).json({
        message: "Join group to send messages",
      });
    }

    const message = await groupMessageService.sendMessage({
      groupId,
      senderId: req.user._id,
      text,
      replyTo,
    });

    return res.status(201).json(message);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

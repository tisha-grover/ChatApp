import mongoose from "mongoose";
import Group from "../models/groupModel.js";
import * as groupService from "../services/groupServices.js";

// helper
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

//  CREATE GROUP
export const createGroup = async (req, res) => {
  try {
    let { name, members = [], isPublic = false } = req.body;

    if (!name || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Group name must be at least 3 characters",
      });
    }

    name = name.trim();
    members = [...new Set(members)];

    if (!isPublic && members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Select at least 1 user for private group",
      });
    }

    members = [...new Set([req.user._id, ...members])];

    const group = await groupService.createGroup({
      name,
      adminId: req.user._id,
      members,
      isPublic,
    });

    return res.status(201).json({
      success: true,
      data: {
        ...group.toObject(),
        totalMembers: group.memberCount,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

//  GET GROUPS
export const getGroups = async (req, res) => {
  try {
    const groups = await groupService.getUserGroups(req.user._id);

    return res.json({
      success: true,
      data: groups.map((g) => ({
        ...g,
        totalMembers: g.memberCount,
      })),
      total: groups.length,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

//  JOIN GROUP
export const joinGroup = async (req, res) => {
  try {
    const { groupId } = req.body;

    if (!isValidId(groupId)) {
      return res.status(400).json({ message: "Invalid groupId" });
    }

    const group = await groupService.joinGroup({
      groupId,
      userId: req.user._id,
    });

    return res.json({
      success: true,
      data: {
        ...group.toObject(),
        totalMembers: group.memberCount,
      },
    });
  } catch (err) {
    return res.status(400).json({
      message: err.message,
    });
  }
};

//  ADD MEMBER
export const addMember = async (req, res) => {
  try {
    const { groupId, userId } = req.body;

    if (!isValidId(groupId) || !isValidId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid IDs",
      });
    }

    const group = await groupService.addMember({
      groupId,
      userId,
      adminId: req.user._id,
    });

    return res.json({
      success: true,
      data: {
        ...group.toObject(),
        totalMembers: group.memberCount,
      },
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

//  REMOVE MEMBER
export const removeMember = async (req, res) => {
  try {
    const { groupId, userId } = req.body;

    if (!isValidId(groupId) || !isValidId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid IDs",
      });
    }

    const result = await groupService.removeMember({
      groupId,
      userId,
      adminId: req.user._id,
    });

    return res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

//  LEAVE GROUP
export const leaveGroup = async (req, res) => {
  try {
    const { groupId } = req.body;

    if (!isValidId(groupId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid groupId",
      });
    }

    const result = await groupService.leaveGroup({
      groupId,
      userId: req.user._id,
    });

    return res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

//  GET GROUP BY SLUG
export const getGroupBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    if (!slug) {
      return res.status(400).json({ message: "Slug required" });
    }

    const group = await Group.findOne({ slug })
      .populate("admin", "name")
      .populate("lastMessage.sender", "name");

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    return res.json({
      ...group.toObject(),
      totalMembers: group.memberCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

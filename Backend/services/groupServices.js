import mongoose from "mongoose";
import Group from "../models/groupModel.js";

// helper
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create Group
export const createGroup = async ({ name, adminId, members, isPublic }) => {
  if (!isValidId(adminId)) throw new Error("Invalid adminId");

  const uniqueMembers = [...new Set(members)];

  const group = await Group.create({
    name,
    admin: adminId,
    members: uniqueMembers,
    isPublic,
  });

  return group;
};

// Get User Group
export const getUserGroups = async (userId) => {
  return await Group.find({
    $or: [
      { members: userId }, // joined groups
      { isPublic: true }, // visible public groups
    ],
  })
    .populate("admin", "name")
    .populate("members", "name")
    .populate("lastMessage.sender", "name")
    .sort({ "lastMessage.createdAt": -1, updatedAt: -1 });
};

//  Join Group
export const joinGroup = async ({ groupId, userId }) => {
  if (!isValidId(groupId) || !isValidId(userId)) {
    throw new Error("Invalid IDs");
  }

  return await Group.findByIdAndUpdate(
    groupId,
    {
      $addToSet: { members: userId },
    },
    { new: true },
  );
};

// Add Member
export const addMember = async ({ groupId, userId, adminId }) => {
  if (!isValidId(groupId) || !isValidId(userId)) throw new Error("Invalid IDs");

  const group = await Group.findOneAndUpdate(
    {
      _id: groupId,
      admin: adminId,
      members: { $ne: userId },
    },
    {
      $addToSet: { members: userId },
    },
    { new: true },
  );

  if (!group) {
    throw new Error("Not allowed or user already exists");
  }

  return group;
};

// Remove Member
export const removeMember = async ({ groupId, userId, adminId }) => {
  if (!isValidId(groupId) || !isValidId(userId)) throw new Error("Invalid IDs");

  const group = await Group.findOne({ _id: groupId });

  if (!group) throw new Error("Group not found");

  if (group.admin.toString() !== adminId.toString()) {
    throw new Error("Only admin can remove members");
  }

  if (group.admin.toString() === userId.toString()) {
    throw new Error("Admin cannot be removed");
  }

  await Group.findByIdAndUpdate(groupId, {
    $pull: { members: userId },
  });

  return { success: true };
};

// Leave Group
export const leaveGroup = async ({ groupId, userId }) => {
  if (!isValidId(groupId) || !isValidId(userId)) throw new Error("Invalid IDs");

  const group = await Group.findById(groupId);

  if (!group) throw new Error("Group not found");

  if (group.admin.toString() === userId.toString()) {
    if (group.members.length === 1) {
      await Group.findByIdAndDelete(groupId);
      return { message: "Group deleted" };
    }

    const newAdmin = group.members.find(
      (m) => m.toString() !== userId.toString(),
    );

    group.admin = newAdmin;
  }

  group.members = group.members.filter(
    (m) => m.toString() !== userId.toString(),
  );

  await group.save();

  return group;
};

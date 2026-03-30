import mongoose from "mongoose";
import Group from "../models/groupModel.js";

// helper
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// slug generator
const generateSlug = (name) =>
  name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");

//  CREATE GROUP
export const createGroup = async ({ name, adminId, members, isPublic }) => {
  if (!isValidId(adminId)) throw new Error("Invalid adminId");

  const uniqueMembers = [...new Set(members)];

  let slug;

  if (isPublic) {
    const baseSlug = generateSlug(name);
    slug = baseSlug;
    let count = 1;

    while (await Group.findOne({ slug })) {
      slug = `${baseSlug}-${count++}`;
    }
  }

  const group = await Group.create({
    name,
    slug,
    admin: adminId,
    members: uniqueMembers,
    isPublic,
    memberCount: uniqueMembers.length,
  });

  return group;
};

//  GET GROUPS
export const getUserGroups = async (userId) => {
  const groups = await Group.find({
    $or: [{ members: userId }, { isPublic: true }],
  })
    .populate("admin", "name")
    .populate("lastMessage.sender", "name")
    .sort({ "lastMessage.createdAt": -1, updatedAt: -1 })
    .lean();

  return groups.map((g) => ({
    ...g,
    isJoined: g.members.some((m) => m.toString() === userId.toString()),
  }));
};

//  JOIN GROUP
export const joinGroup = async ({ groupId, userId }) => {
  if (!isValidId(groupId) || !isValidId(userId)) {
    throw new Error("Invalid IDs");
  }

  const group = await Group.findById(groupId);
  if (!group) throw new Error("Group not found");

  const isMember = group.members.some(
    (m) => m.toString() === userId.toString(),
  );

  if (!isMember) {
    group.members.push(userId);
    group.memberCount = group.members.length;
    await group.save();
  }

  return group;
};

//  ADD MEMBER (ADMIN)
export const addMember = async ({ groupId, userId, adminId }) => {
  if (!isValidId(groupId) || !isValidId(userId)) {
    throw new Error("Invalid IDs");
  }

  const group = await Group.findOne({
    _id: groupId,
    admin: adminId,
  });

  if (!group) throw new Error("Not allowed");

  const isMember = group.members.some(
    (m) => m.toString() === userId.toString(),
  );

  if (!isMember) {
    group.members.push(userId);
    group.memberCount = group.members.length;
    await group.save();
  }

  return group;
};

//  REMOVE MEMBER
export const removeMember = async ({ groupId, userId, adminId }) => {
  const group = await Group.findById(groupId);

  if (!group) throw new Error("Group not found");

  if (group.admin.toString() !== adminId.toString()) {
    throw new Error("Only admin can remove members");
  }

  if (group.admin.toString() === userId.toString()) {
    throw new Error("Admin cannot be removed");
  }

  group.members = group.members.filter(
    (m) => m.toString() !== userId.toString(),
  );

  group.memberCount = group.members.length;

  await group.save();

  return { success: true };
};

//  LEAVE GROUP
export const leaveGroup = async ({ groupId, userId }) => {
  const group = await Group.findById(groupId);

  if (!group) throw new Error("Group not found");

  const isMember = group.members.some(
    (m) => m.toString() === userId.toString(),
  );

  if (!isMember) return group;

  // Admin leaving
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

  group.memberCount = group.members.length;

  await group.save();

  return group;
};

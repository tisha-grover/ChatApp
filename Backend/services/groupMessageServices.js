import GroupMessage from "../models/groupMessageModel.js";
import Group from "../models/groupModel.js";

// GET MESSAGES
export const getMessages = async ({ groupId, page = 0, limit = 50 }) => {
  const messages = await GroupMessage.find({ groupId })
    .sort({ createdAt: -1 })
    .skip(page * limit)
    .limit(Number(limit))
    .populate("sender", "name")
    .populate({
      path: "replyTo",
      populate: {
        path: "sender",
        select: "name",
      },
    })
    .lean();
  return messages.reverse();
};

// SEND MESSAGE
export const sendMessage = async ({ groupId, senderId, text, replyTo }) => {
  const message = await GroupMessage.create({
    groupId,
    sender: senderId,
    text,
    replyTo: replyTo || null,
  });

  await message.populate([
    { path: "sender", select: "name" },
    {
      path: "replyTo",
      populate: {
        path: "sender",
        select: "name",
      },
    },
  ]);

  //  LAST MESSAGE
  await Group.findByIdAndUpdate(groupId, {
    lastMessage: {
      text,
      sender: senderId,
      createdAt: new Date(),
    },
  });

  return message;
};

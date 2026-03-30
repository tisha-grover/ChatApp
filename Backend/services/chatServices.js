import { Message } from "../models/chatModel.js";
import { User } from "../models/authModel.js";

// Get all Users except logged-in user
export const getAllUsers = async ({ id }) => {
  const users = await User.find({ _id: { $ne: id } })
    .select("_id name email")
    .lean();

  const messages = await Message.aggregate([
    {
      $match: {
        $or: [{ sender: id }, { receiver: id }],
      },
    },
    { $sort: { createdAt: -1 } },
    {
      $project: {
        sender: 1,
        receiver: 1,
        text: 1,
        createdAt: 1,
        otherUser: {
          $cond: [{ $eq: ["$sender", id] }, "$receiver", "$sender"],
        },
      },
    },
    {
      $group: {
        _id: "$otherUser",
        lastMessage: { $first: "$$ROOT" },
      },
    },
  ]);

  const messageMap = {};
  messages.forEach((m) => {
    messageMap[m._id.toString()] = m.lastMessage;
  });

  return users.map((user) => ({
    ...user,
    lastMessage: messageMap[user._id.toString()] || null,
  }));
};

// Get messages between two users
export const getUserMessages = async ({ senderId, receiverId }) => {
  if (!senderId || !receiverId) {
    throw new Error("Sender and Receiver IDs are required");
  }
  const messages = await Message.find({
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId },
    ],
  })
    .sort({ createdAt: 1 })
    .populate("sender", "name email")
    .populate("receiver", "name email")
    .populate({
      path: "replyTo",
      populate: {
        path: "sender",
        select: "name",
      },
    });
  return messages;
};

//  Send message
export const sendMessage = async ({ senderId, receiverId, text, replyTo }) => {
  const newMessage = await Message.create({
    sender: senderId,
    receiver: receiverId,
    text,
    replyTo: replyTo || null,
  });

  return await newMessage.populate("sender replyTo");
};

// Delete message
export const deleteMessage = async ({ messageId, userId }) => {
  const msg = await Message.findById(messageId);

  if (!msg) throw new Error("Message not found");

  if (msg.sender.toString() !== userId.toString()) {
    throw new Error("Not allowed");
  }

  msg.text = "";
  msg.isDeleted = true;

  await msg.save();

  return msg;
};

// Update message
export const updateMessage = async ({ messageId, text }) => {
  if (!messageId || !text) {
    throw new Error("Message ID and text are required");
  }

  const updatedMessage = await Message.findByIdAndUpdate(
    messageId,
    { text },
    { new: true },
  );

  if (!updatedMessage) {
    throw new Error("Message not found");
  }

  return updatedMessage;
};

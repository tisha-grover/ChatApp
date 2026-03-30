import * as chatServices from "../services/chatServices.js";

//  Get all users except logged-in user
export const getAllUsers = async (req, res) => {
  try {
    const id = req.user._id;

    const users = await chatServices.getAllUsers({ id });

    return res.json(users);
  } catch (error) {
    return res.status(500).json({
      message: error?.message || "Failed to fetch users",
    });
  }
};

//  Get messages between logged-in user and another user
export const getUserMessages = async (req, res) => {
  try {
    const { receiverId } = req.params;

    const messages = await chatServices.getUserMessages({
      senderId: req.user._id,
      receiverId,
    });

    return res.json(messages);
  } catch (error) {
    return res.status(400).json({
      message: error?.message || "Failed to fetch messages",
    });
  }
};

//  Send message
export const sendMessage = async (req, res) => {
  try {
    const { receiverId, text } = req.body;

    const message = await chatServices.sendMessage({
      senderId: req.user._id,
      receiverId,
      text,
    });

    return res.status(201).json(message);
  } catch (error) {
    return res.status(400).json({
      message: error?.message || "Failed to send message",
    });
  }
};

//  Update message
export const updateMessage = async (req, res) => {
  try {
    const { messageId, text } = req.body;

    const message = await chatServices.updateMessage({
      messageId,
      text,
    });

    return res.json(message);
  } catch (error) {
    return res.status(400).json({
      message: error?.message || "Failed to update message",
    });
  }
};

//  Delete message
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.body;

    const message = await chatServices.deleteMessage({
      messageId,
    });

    return res.json(message);
  } catch (error) {
    return res.status(400).json({
      message: error?.message || "Failed to delete message",
    });
  }
};

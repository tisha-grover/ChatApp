import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Message } from "./models/chatModel.js";
import GroupMessage from "./models/groupMessageModel.js";
import Group from "./models/groupModel.js";

let io;

const onlineUsers = new Map();

// helper
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      methods: ["GET", "POST"],
    },
  });

  //  Auth Middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) return next(new Error("Not authorized"));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.userId);

    socket.join(socket.userId);

    if (!onlineUsers.has(socket.userId)) {
      onlineUsers.set(socket.userId, new Set());
    }
    onlineUsers.get(socket.userId).add(socket.id);

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));

    //  Private Message
    socket.on("sendMessage", async ({ receiverId, text, replyTo }) => {
      try {
        if (!text?.trim()) return;
        if (!isValidId(receiverId)) return;

        const message = await Message.create({
          sender: socket.userId,
          receiver: receiverId,
          text,
          replyTo: replyTo || null,
        });

        const populatedMsg = await message.populate([
          { path: "sender", select: "name" },
          {
            path: "replyTo",
            populate: { path: "sender", select: "name" },
          },
        ]);

        io.to(receiverId).emit("receiveMessage", populatedMsg);
        io.to(socket.userId).emit("receiveMessage", populatedMsg);
      } catch (err) {
        socket.emit("errorMessage", err.message);
      }
    });

    //  Group Message
    socket.on("sendGroupMessage", async ({ groupId, text, replyTo }) => {
      try {
        if (!text?.trim()) return;
        if (!isValidId(groupId)) return;

        const group = await Group.findById(groupId);
        if (!group) {
          return socket.emit("errorMessage", "Group not found");
        }

        //  Permission Check
        if (
          !group.isPublic &&
          !group.members.some((m) => m.toString() === socket.userId.toString())
        ) {
          return socket.emit("errorMessage", "Not allowed");
        }

        //  Create Message After check
        const message = await GroupMessage.create({
          groupId,
          sender: socket.userId,
          text,
          replyTo: replyTo || null,
        });

        const populatedMsg = await message.populate([
          { path: "sender", select: "name" },
          {
            path: "replyTo",
            populate: { path: "sender", select: "name" },
          },
        ]);

        // Last Message
        await Group.findByIdAndUpdate(groupId, {
          lastMessage: {
            text,
            sender: socket.userId,
            createdAt: new Date(),
          },
        });

        io.to(groupId).emit("groupMessage", populatedMsg);
      } catch (err) {
        socket.emit("errorMessage", err.message);
      }
    });

    //  Group Join
    socket.on("joinGroup", async (groupId) => {
      if (!isValidId(groupId)) return;

      const group = await Group.findById(groupId);
      if (!group) return;

      //  Only allow join if public or member
      if (
        group.isPublic ||
        group.members.some((m) => m.toString() === socket.userId.toString())
      ) {
        socket.join(groupId);
      }
    });

    //  Leave Group
    socket.on("leaveGroup", (groupId) => {
      if (!isValidId(groupId)) return;
      socket.leave(groupId);
    });

    //  Private Typing
    socket.on("typing", ({ receiverId }) => {
      if (!isValidId(receiverId)) return;

      socket.to(receiverId).emit("typing", {
        senderId: socket.userId,
      });
    });

    socket.on("stopTyping", ({ receiverId }) => {
      if (!isValidId(receiverId)) return;

      socket.to(receiverId).emit("stopTyping", {
        senderId: socket.userId,
      });
    });

    //  Group Typing
    socket.on("groupTyping", ({ groupId, user }) => {
      if (!isValidId(groupId)) return;

      socket.to(groupId).emit("groupTyping", {
        groupId,
        user,
      });
    });

    socket.on("groupStopTyping", ({ groupId }) => {
      if (!isValidId(groupId)) return;

      socket.to(groupId).emit("groupStopTyping", {
        groupId,
      });
    });

    //  Disconnect
    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.userId);

      const userSockets = onlineUsers.get(socket.userId);

      if (userSockets) {
        userSockets.delete(socket.id);

        if (userSockets.size === 0) {
          onlineUsers.delete(socket.userId);
        }
      }

      io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket not initialized");
  return io;
};

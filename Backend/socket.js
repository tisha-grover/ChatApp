import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { Message } from "./models/chatModel.js";
import GroupMessage from "./models/groupMessageModel.js";
import Group from "./models/groupModel.js";

let io;

const onlineUsers = new Map();

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      methods: ["GET", "POST"],
    },
  });

  //  AUTH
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

    //  MULTI TAB SAFE
    if (!onlineUsers.has(socket.userId)) {
      onlineUsers.set(socket.userId, new Set());
    }
    onlineUsers.get(socket.userId).add(socket.id);

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));

    //  PRIVATE MESSAGE
    socket.on("sendMessage", async ({ receiverId, text, replyTo }) => {
      try {
        if (!text?.trim()) return;

        const message = await Message.create({
          sender: socket.userId,
          receiver: receiverId,
          text,
          replyTo: replyTo || null,
        });

        const populatedMsg = await message.populate("sender replyTo");

        io.to(receiverId).emit("receiveMessage", populatedMsg);
        io.to(socket.userId).emit("receiveMessage", populatedMsg);
      } catch (err) {
        socket.emit("errorMessage", err.message);
      }
    });

    //  GROUP MESSAGE
    socket.on("sendGroupMessage", async ({ groupId, text, replyTo }) => {
      try {
        if (!text?.trim()) return;

        const message = await GroupMessage.create({
          groupId,
          sender: socket.userId,
          text,
          replyTo: replyTo || null,
        });

        const populatedMsg = await message.populate("sender replyTo");

        //   LAST MESSAGE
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

    // GROUP JOIN / LEAVE
    socket.on("joinGroup", (groupId) => {
      socket.join(groupId);
    });

    socket.on("leaveGroup", (groupId) => {
      socket.leave(groupId);
    });

    // PRIVATE TYPING
    socket.on("typing", ({ receiverId }) => {
      if (!receiverId) return;

      socket.to(receiverId).emit("typing", {
        senderId: socket.userId,
      });
    });

    socket.on("stopTyping", ({ receiverId }) => {
      if (!receiverId) return;

      socket.to(receiverId).emit("stopTyping", {
        senderId: socket.userId,
      });
    });

    // GROUP TYPING
    socket.on("groupTyping", ({ groupId, user }) => {
      if (!groupId) return;

      socket.to(groupId).emit("groupTyping", {
        groupId,
        user,
      });
    });

    socket.on("groupStopTyping", ({ groupId }) => {
      if (!groupId) return;

      socket.to(groupId).emit("groupStopTyping", {
        groupId,
      });
    });

    // DISCONNECT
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

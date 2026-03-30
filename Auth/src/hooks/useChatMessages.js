import { useEffect, useState } from "react";
import { useSocket } from "./useSocket";
import { useAuth } from "./useAuth";
import { useGetUserMessagesQuery } from "../lib/api/chatApi";
import { useGetGroupMessagesQuery } from "../lib/api/groupMessageApi";

export const useChatMessages = ({ chatId, chatType }) => {
  const socket = useSocket();
  const { userId } = useAuth();

  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [groupTypingUser, setGroupTypingUser] = useState(null);

  const userQuery = useGetUserMessagesQuery(
    { receiverId: chatId, page: 0, limit: 50 },
    { skip: chatType !== "private" || !chatId },
  );

  const groupQuery = useGetGroupMessagesQuery(chatId, {
    skip: chatType !== "group" || !chatId,
  });

  const data = chatType === "group" ? groupQuery.data : userQuery.data;

  useEffect(() => {
    setMessages(data || []);
  }, [data]);

  useEffect(() => {
    if (!socket || !chatId) return;

    if (chatType === "group") {
      socket.emit("joinGroup", chatId);
    }

    const handleMessage = (msg) => {
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === msg._id);
        if (exists) return prev;
        return [...prev, msg];
      });
    };

    const handleTyping = ({ senderId }) => {
      if (chatType === "private" && senderId === chatId) {
        setIsTyping(true);
      }
    };

    const handleStopTyping = ({ senderId }) => {
      if (chatType === "private" && senderId === chatId) {
        setIsTyping(false);
      }
    };

    const handleGroupTyping = ({ user }) => {
      if (chatType === "group") {
        setGroupTypingUser(user);
      }
    };

    const handleGroupStopTyping = () => {
      if (chatType === "group") {
        setGroupTypingUser(null);
      }
    };

    socket.on("receiveMessage", handleMessage);
    socket.on("groupMessage", handleMessage);

    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    socket.on("groupTyping", handleGroupTyping);
    socket.on("groupStopTyping", handleGroupStopTyping);

    return () => {
      socket.off("receiveMessage", handleMessage);
      socket.off("groupMessage", handleMessage);

      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);

      socket.off("groupTyping", handleGroupTyping);
      socket.off("groupStopTyping", handleGroupStopTyping);

      if (chatType === "group") {
        socket.emit("leaveGroup", chatId);
      }
    };
  }, [socket, chatId, chatType]);

  const sendMessage = ({ text, replyTo }) => {
    if (!text?.trim()) return;

    if (chatType === "group") {
      socket.emit("sendGroupMessage", {
        groupId: chatId,
        text,
        replyTo,
      });
    } else {
      socket.emit("sendMessage", {
        receiverId: chatId,
        text,
        replyTo,
      });
    }
  };

  return {
    messages,
    sendMessage,
    isTyping,
    groupTypingUser,
    userId,
  };
};

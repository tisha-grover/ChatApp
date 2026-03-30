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

  const userQuery = useGetUserMessagesQuery(
    {
      receiverId: chatId,
      page: 0,
      limit: 50,
    },
    {
      skip: chatType !== "private" || !chatId,
    },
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
    const handleUpdate = (updatedMsg) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === updatedMsg._id ? updatedMsg : m)),
      );
    };

    const handleDelete = (deletedMsg) => {
      setMessages((prev) =>
        prev.map((m) => (m._id === deletedMsg._id ? deletedMsg : m)),
      );
    };

    socket.on("receiveMessage", handleMessage);
    socket.on("groupMessage", handleMessage);
    socket.on("messageUpdated", handleUpdate);
    socket.on("messageDeleted", handleDelete);

    socket.on("typing", ({ senderId }) => {
      if (chatType === "private" && senderId === chatId) {
        setIsTyping(true);
      }
    });

    socket.on("stopTyping", ({ senderId }) => {
      if (chatType === "private" && senderId === chatId) {
        setIsTyping(false);
      }
    });

    return () => {
      socket.off("receiveMessage", handleMessage);
      socket.off("groupMessage", handleMessage);
      socket.off("messageUpdated", handleUpdate);
      socket.off("messageDeleted", handleDelete);
      socket.off("typing");
      socket.off("stopTyping");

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

  //  Edit
  const editMessage = (messageId, text) => {
    socket.emit("editMessage", { messageId, text });
  };

  //  Delete
  const deleteMessage = (messageId) => {
    socket.emit("deleteMessage", { messageId });
  };

  return {
    messages,
    sendMessage,
    editMessage,
    deleteMessage,
    isTyping,
    userId,
  };
};

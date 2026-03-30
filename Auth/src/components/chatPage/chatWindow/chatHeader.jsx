import { useState, useEffect } from "react";
import { useChat } from "../../../context/chatContext";
import { useSocket } from "../../../hooks/useSocket";
import GroupInfo from "../groupMessages/groupInfo";
import { useGetAllUsersQuery } from "../../../lib/api/chatApi";
import { useGetGroupsQuery } from "../../../lib/api/groupApi";

const ChatHeader = () => {
  const socket = useSocket();
  const { activeChat } = useChat();

  const { data: users = [] } = useGetAllUsersQuery();
  const { data } = useGetGroupsQuery();
  const groups = data?.data || [];

  const [typingUsers, setTypingUsers] = useState([]);
  const [showInfo, setShowInfo] = useState(false);

  const chat =
    activeChat?.chatType === "group"
      ? groups.find((g) => g._id === activeChat.chatId)
      : users.find((u) => u._id === activeChat?.chatId);

  const isGroup = activeChat?.chatType === "group";

  // Typing
  useEffect(() => {
    if (!socket) return;

    const handleTyping = ({ senderId }) => {
      setTypingUsers((prev) => [...new Set([...prev, senderId])]);
    };

    const handleStopTyping = ({ senderId }) => {
      setTypingUsers((prev) => prev.filter((id) => id !== senderId));
    };

    socket.on("typing", handleTyping);
    socket.on("stopTyping", handleStopTyping);

    return () => {
      socket.off("typing", handleTyping);
      socket.off("stopTyping", handleStopTyping);
    };
  }, [socket]);

  const isTyping =
    activeChat?.chatType === "private" &&
    typingUsers.includes(activeChat.chatId);

  if (!chat) {
    return (
      <div className="p-4 border-b bg-white dark:bg-gray-900 text-gray-400">
        Loading...
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-white dark:bg-gray-900 border-b shadow-sm">
        {/* Left */}
        <div
          className={`flex items-center gap-3 ${
            isGroup ? "cursor-pointer" : ""
          }`}
          onClick={() => isGroup && setShowInfo(true)}
        >
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
            {chat.name?.charAt(0)?.toUpperCase() || "?"}
          </div>

          {/* Name */}
          <div>
            <h2 className="font-semibold text-gray-800 dark:text-white">
              {chat.name}
            </h2>

            <p className="text-xs text-gray-500">
              {isGroup ? (
                `${chat.totalMembers || chat.memberCount || 0} members`
              ) : isTyping ? (
                <span className="text-green-500 italic">typing...</span>
              ) : null}
            </p>
          </div>
        </div>
      </div>

      {/* Group Info */}
      {showInfo && isGroup && (
        <GroupInfo group={chat} onClose={() => setShowInfo(false)} />
      )}
    </>
  );
};

export default ChatHeader;

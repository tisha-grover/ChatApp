import { useState, useEffect } from "react";
import { useGetAllUsersQuery } from "../../lib/api/chatApi";
import { useGetGroupsQuery } from "../../lib/api/groupApi";
import { useChat } from "../../context/chatContext";
import { useSocket } from "../../hooks/useSocket";
import CreateGroupModal from "./groupMessages/createGroup";
import { Lock, Globe } from "lucide-react";

const Sidebar = () => {
  const { activeChat, selectUser, selectGroup } = useChat();

  const { data: users = [] } = useGetAllUsersQuery();
  const { data } = useGetGroupsQuery();
  const groups = data?.data || [];

  const [search, setSearch] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingGroup, setTypingGroup] = useState(null);
  const [localGroups, setLocalGroups] = useState([]);

  const socket = useSocket();

  useEffect(() => {
    setLocalGroups(groups);
  }, [groups]);

  // Online Users
  useEffect(() => {
    if (!socket) return;
    socket.on("onlineUsers", setOnlineUsers);
    return () => socket.off("onlineUsers");
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (msg) => {
      setLocalGroups((prev) => {
        const updated = prev.map((g) => {
          if (g._id === (msg.groupId?._id || msg.groupId)) {
            return {
              ...g,
              lastMessage: {
                text: msg.text,
                sender: msg.sender,
                createdAt: msg.createdAt,
              },
            };
          }
          return g;
        });

        return updated.sort(
          (a, b) =>
            new Date(b.lastMessage?.createdAt || 0) -
            new Date(a.lastMessage?.createdAt || 0),
        );
      });
    };

    socket.on("groupMessage", handleMessage);
    return () => socket.off("groupMessage", handleMessage);
  }, [socket]);

  // Typing
  useEffect(() => {
    if (!socket) return;

    socket.on("groupTyping", ({ groupId }) => setTypingGroup(groupId));
    socket.on("groupStopTyping", () => setTypingGroup(null));

    return () => {
      socket.off("groupTyping");
      socket.off("groupStopTyping");
    };
  }, [socket]);

  const filteredGroups = localGroups.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="w-[30%] h-screen flex flex-col bg-linear-to-b from-gray-950 to-gray-900 text-white border-r border-gray-800 shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 border-b border-gray-800">
          <h2 className="text-lg font-semibold">Workspace</h2>

          <button
            onClick={() => setOpenModal(true)}
            className="bg-blue-600 px-3 py-1 rounded-md text-sm"
          >
            + Channel
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-gray-800">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full px-3 py-2 rounded-lg bg-gray-800 text-sm"
          />
        </div>

        {/* Channels */}
        <div className="px-2 mt-3">
          <p className="text-xs text-gray-400 mb-2 px-2">CHANNELS</p>

          {filteredGroups.map((group) => {
            const isActive =
              activeChat?.chatId === group._id &&
              activeChat?.chatType === "group";

            return (
              <div
                key={group._id}
                onClick={() => selectGroup(group)}
                className={`px-3 py-2 rounded-lg cursor-pointer
                ${
                  isActive
                    ? "bg-blue-600/20 border-l-4 border-blue-500"
                    : "hover:bg-gray-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  {group.isPublic ? <Globe size={14} /> : <Lock size={14} />}
                  <span> {group.name}</span>
                </div>

                {typingGroup === group._id && (
                  <p className="text-xs text-green-400 mt-1">typing...</p>
                )}
              </div>
            );
          })}
        </div>

        {/* Users */}
        <div className="px-2 mt-5 flex-1 overflow-y-auto">
          <p className="text-xs text-gray-400 mb-2 px-2">DIRECT MESSAGES</p>

          {filteredUsers.map((user) => {
            const isActive =
              activeChat?.chatId === user._id &&
              activeChat?.chatType === "private";

            const isOnline = onlineUsers.includes(user._id);

            return (
              <div
                key={user._id}
                onClick={() => selectUser(user)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer
                ${
                  isActive
                    ? "bg-blue-600/20 border-l-4 border-blue-500"
                    : "hover:bg-gray-800"
                }`}
              >
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-xs">
                    {user.name[0]}
                  </div>

                  <span
                    className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ${
                      isOnline ? "bg-green-500" : "bg-gray-500"
                    }`}
                  />
                </div>

                <span>{user.name}</span>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("activeChat");
              window.location.href = "/";
            }}
            className="w-full bg-red-500 py-2 rounded-md"
          >
            Logout
          </button>
        </div>
      </div>

      <CreateGroupModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
      />
    </>
  );
};

export default Sidebar;

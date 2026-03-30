import { useState, useEffect } from "react";
import { useGetAllUsersQuery } from "../../lib/api/chatApi";
import {
  useGetGroupsQuery,
  useJoinGroupMutation,
} from "../../lib/api/groupApi";
import { useChat } from "../../context/chatContext";
import { useSocket } from "../../hooks/useSocket";
import CreateGroupModal from "./groupMessages/createGroup";
import { Lock, Globe } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Sidebar = () => {
  const navigate = useNavigate();
  const { activeChat, selectUser, selectGroup } = useChat();

  const { data: users = [] } = useGetAllUsersQuery();
  const { data } = useGetGroupsQuery();
  const [joinGroup] = useJoinGroupMutation();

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

  // Last Message Update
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

  //  Filters
  const filteredGroups = localGroups.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase()),
  );

  const joinedGroups = filteredGroups.filter((g) => g.isJoined);
  const publicGroups = filteredGroups.filter((g) => !g.isJoined && g.isPublic);

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  //  Join
  const handleJoin = async (group) => {
    try {
      const res = await joinGroup({ groupId: group._id }).unwrap();

      toast.success("Joined channel ");

      const finalGroup = res?.data?.data || group;

      selectGroup(finalGroup);

      //  Navigate
      if (group.slug) {
        navigate(`/channel/${group.slug}`);
      }
    } catch (err) {
      toast.error("Failed to join");
    }
  };

  // Logout
  const confirmLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleLogout = () => {
    toast.dismiss();

    toast(
      (t) => (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            Are you sure you want to logout?
          </p>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="px-3 py-1 text-sm rounded bg-gray-200"
            >
              No
            </button>

            <button
              onClick={() => {
                confirmLogout();
                toast.dismiss(t.id);
              }}
              className="px-3 py-1 text-sm rounded bg-red-500 text-white"
            >
              Yes
            </button>
          </div>
        </div>
      ),
      { duration: Infinity },
    );
  };

  return (
    <>
      <div className="w-[30%] h-screen flex flex-col bg-linear-to-b from-gray-950 to-gray-900 text-white border-r border-gray-800">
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

        {/*  Joined Channels */}
        <div className="px-2 mt-3">
          <p className="text-xs text-gray-400 mb-2 px-2">CHANNELS</p>

          {joinedGroups.map((group) => {
            const isActive =
              activeChat?.chatId === group._id &&
              activeChat?.chatType === "group";

            return (
              <div
                key={group._id}
                onClick={() => {
                  selectGroup(group);
                  if (group.slug) {
                    navigate(`/channel/${group.slug}`);
                  }
                }}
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

        {/*  Public Channels */}
        <div className="px-2 mt-4">

          {publicGroups.map((group) => (
            <div
              key={group._id}
              className="px-3 py-2 rounded-lg flex justify-between items-center hover:bg-gray-800"
            >
              <div className="flex items-center gap-2">
                <Globe size={14} />
                <span> {group.name}</span>
              </div>

              <button
                onClick={() => handleJoin(group)}
                className="text-xs bg-blue-600 px-2 py-1 rounded"
              >
                Join
              </button>
            </div>
          ))}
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
            onClick={handleLogout}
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

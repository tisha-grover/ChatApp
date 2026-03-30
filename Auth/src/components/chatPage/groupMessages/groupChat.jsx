import { useEffect, useState, useRef } from "react";
import { useChat } from "../../../context/chatContext";
import { getSocket } from "../../../lib/socket";
import { useGetGroupMessagesQuery } from "../../../lib/api/groupMessageApi";
import { useGetGroupsQuery } from "../../../lib/api/groupApi";

const GroupChat = () => {
  const { selectedGroupId } = useChat();

  const { data: groupData } = useGetGroupsQuery();
  const groups = groupData?.data || [];

  const selectedGroup = groups.find((g) => g._id === selectedGroupId);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [typingUser, setTypingUser] = useState(null);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  const groupId = selectedGroup?._id;

  const { data } = useGetGroupMessagesQuery(groupId, {
    skip: !groupId,
  });

  let myId = null;
  let myName = "You";

  try {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      myId = decoded.id;
      myName = decoded.name || "You";
    }
  } catch {}

  if (!selectedGroup) {
    return (
      <div className="w-[70%] flex items-center justify-center text-gray-400">
        Select a channel to start chatting
      </div>
    );
  }

  useEffect(() => {
    socketRef.current = getSocket();
  }, []);

  // Load Message
  useEffect(() => {
    if (data) setMessages(data);
  }, [data]);

  // Socket Events
  useEffect(() => {
    if (!groupId || !socketRef.current) return;

    const socket = socketRef.current;

    socket.emit("joinGroup", groupId);

    socket.on("groupMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("groupTyping", ({ user }) => {
      setTypingUser(user);
    });

    socket.on("groupStopTyping", () => {
      setTypingUser(null);
    });

    return () => {
      socket.emit("leaveGroup", groupId);
      socket.off("groupMessage");
      socket.off("groupTyping");
      socket.off("groupStopTyping");
    };
  }, [groupId]);

  // Auto Scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  // Send Message
  const sendMessage = () => {
    if (!text.trim()) return;

    socketRef.current.emit("sendGroupMessage", {
      groupId,
      text,
    });

    setText("");
    socketRef.current.emit("groupStopTyping", { groupId });
  };

  // Handle Typing
  const handleTyping = (value) => {
    setText(value);

    socketRef.current.emit("groupTyping", {
      groupId,
      user: myName,
    });
    setTimeout(() => {
      socketRef.current.emit("groupStopTyping", { groupId });
    }, 1500);
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="w-[70%] flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <div className="p-4 border-b bg-white dark:bg-gray-800">
        <h2 className="font-semibold text-lg"># {selectedGroup.name}</h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {messages.map((msg, index) => {
          const senderId = msg.sender?._id || msg.sender;
          const isMe = senderId === myId;

          const prevMsg = messages[index - 1];
          const isSameSender =
            prevMsg && (prevMsg.sender?._id || prevMsg.sender) === senderId;

          const senderName = isMe
            ? "You"
            : typeof msg.sender === "object"
              ? msg.sender.name
              : "User";

          return (
            <div key={msg._id || index}>
              <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[60%]">
                  {!isSameSender && (
                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                      {senderName}
                    </p>
                  )}

                  <div
                    className={`px-4 py-2 rounded-2xl ${
                      isMe
                        ? "bg-blue-500 text-white"
                        : "bg-white dark:bg-gray-700"
                    }`}
                  >
                    <p>{msg.text}</p>

                    <p className="text-[10px] text-right opacity-60 mt-1">
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing */}
        {typingUser && (
          <div className="flex justify-start">
            <div className="max-w-[60%]">
              <p className="text-xs text-gray-500 mb-1">{typingUser}</p>

              <div className="bg-white dark:bg-gray-700 px-4 py-2 rounded-2xl flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t flex gap-2 bg-white dark:bg-gray-800">
        <input
          value={text}
          onChange={(e) => handleTyping(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-full"
          placeholder="Type message..."
        />

        <button
          onClick={sendMessage}
          className="bg-blue-500 text-white px-5 rounded-full"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default GroupChat;

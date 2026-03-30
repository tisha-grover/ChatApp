import { useState } from "react";
import { X } from "lucide-react";
import { useSocket } from "../../../hooks/useSocket";

const ChatInput = ({
  sendMessage,
  replyMessage,
  setReplyMessage,
  chatId,
  chatType,
}) => {
  const socket = useSocket();
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;

    sendMessage({
      text,
      replyTo: replyMessage?._id || null,
    });

    setText("");
    setReplyMessage(null);
  };

  const handleTyping = (value) => {
    setText(value);

    if (!socket) return;

    if (chatType === "group") {
      socket.emit("groupTyping", {
        groupId: chatId,
      });
    } else {
      socket.emit("typing", {
        receiverId: chatId,
      });
    }

    if (typingTimeout) clearTimeout(typingTimeout);

    const timeout = setTimeout(() => {
      if (chatType === "group") {
        socket.emit("groupStopTyping", {
          groupId: chatId,
        });
      } else {
        socket.emit("stopTyping", {
          receiverId: chatId,
        });
      }
    }, 1200);

    setTypingTimeout(timeout);
  };

  const [typingTimeout, setTypingTimeout] = useState(null);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="p-3 border-t bg-white dark:bg-gray-800">
      {/* Reply Block */}
      {replyMessage && (
        <div className="mb-2 px-3 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg flex justify-between items-center">
          <div className="text-sm">
            <p className="font-semibold">
              {replyMessage?.sender?.name || "User"}
            </p>
            <p className="truncate text-xs opacity-70">{replyMessage.text}</p>
          </div>

          <button onClick={() => setReplyMessage(null)}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => handleTyping(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 border rounded-full outline-none"
        />

        <button
          onClick={handleSend}
          className="bg-blue-500 text-white px-5 rounded-full"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatInput;

import { useState } from "react";
import { useChat } from "../../../context/chatContext";
import { useChatMessages } from "../../../hooks/useChatMessages";

const GroupChat = () => {
  const { selectedGroupId } = useChat();

  const { messages, sendMessage, groupTypingUser, userId } = useChatMessages({
    chatId: selectedGroupId,
    chatType: "group",
  });

  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage({ text });
    setText("");
  };

  return (
    <div className="w-[70%] flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const senderId = msg.sender?._id || msg.sender;
          const isMe = senderId === userId;

          return (
            <div
              key={msg._id}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`px-4 py-2 rounded-2xl max-w-[60%] ${
                  isMe ? "bg-blue-500 text-white" : "bg-white dark:bg-gray-700"
                }`}
              >
                {/* Threads */}
                {msg.replyTo && (
                  <div className="mb-1 text-xs bg-gray-200 dark:bg-gray-600 p-1 rounded">
                    <p className="font-semibold">
                      {msg.replyTo?.sender?.name || "User"}
                    </p>
                    <p className="truncate">{msg.replyTo?.text}</p>
                  </div>
                )}

                <p>{msg.text}</p>
              </div>
            </div>
          );
        })}

        {/* Typing */}
        {groupTypingUser && (
          <p className="text-xs text-gray-500">{groupTypingUser} typing...</p>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t flex gap-2 bg-white dark:bg-gray-800">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-full"
          placeholder="Type message..."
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

export default GroupChat;

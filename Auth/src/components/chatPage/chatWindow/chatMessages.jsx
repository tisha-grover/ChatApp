import { useRef } from "react";
import { useAutoScroll } from "../../../hooks/useAutoScroll";
import { useFormat } from "../../../hooks/useFormat";
import { useAuth } from "../../../hooks/useAuth";
import { Reply, Pencil, Trash2 } from "lucide-react";

const ChatMessages = ({
  messages,
  setReplyMessage,
  editMessage,
  deleteMessage,
  isTyping,
}) => {
  const bottomRef = useRef(null);
  const { formatTime, formatDateLabel } = useFormat();
  const { userId } = useAuth();

  useAutoScroll(bottomRef, messages);

  const handleEditMessage = (msg) => {
    const newText = prompt("Edit message", msg.text);
    if (newText) editMessage(msg._id, newText);
  };

  let lastDate = null;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
      {messages.map((msg, index) => {
        const senderId = msg.sender?._id || msg.sender;
        const isMe = senderId === userId;

        const prevMsg = messages[index - 1];
        const isSameSender =
          prevMsg && (prevMsg.sender?._id || prevMsg.sender) === senderId;

        const senderName = isMe
          ? "You"
          : typeof msg.sender === "object"
            ? msg.sender.name
            : "User";

        const createdAt = new Date(msg.createdAt);
        const currentDate = createdAt.toDateString();
        const showDate = currentDate !== lastDate;
        lastDate = currentDate;

        return (
          <div key={msg._id || index}>
            {/* Date */}
            {showDate && (
              <div className="flex justify-center my-4">
                <span className="text-xs bg-gray-300 dark:bg-gray-700 px-3 py-1 rounded-full">
                  {formatDateLabel(createdAt)}
                </span>
              </div>
            )}

            <div
              className={`flex group ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div className="relative max-w-[70%]">
                {/* Actions */}
                <div
                  className={`absolute top-0 ${
                    isMe ? "-left-16" : "-right-16"
                  } flex gap-2 opacity-0 group-hover:opacity-100 transition`}
                >
                  <button
                    onClick={() => setReplyMessage(msg)}
                    className="p-1 bg-white dark:bg-gray-800 rounded-full shadow"
                  >
                    <Reply size={14} />
                  </button>

                  {isMe && !msg.isDeleted && (
                    <>
                      <button
                        onClick={() => handleEditMessage(msg)}
                        className="p-1 bg-white dark:bg-gray-800 rounded-full shadow"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        onClick={() => deleteMessage(msg._id)}
                        className="p-1 bg-white dark:bg-gray-800 rounded-full shadow hover:bg-red-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>

                {!isSameSender && (
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    {senderName}
                  </p>
                )}

                {/* Message */}
                <div
                  className={`px-4 py-2 rounded-2xl shadow-md text-sm ${
                    isMe
                      ? "bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-br-none"
                      : "bg-white dark:bg-gray-700 rounded-bl-none"
                  }`}
                >
                  {/* Reply Block */}
                  {msg.replyTo && (
                    <div className="mb-2 px-2 py-1 rounded-lg text-xs bg-gray-200 dark:bg-gray-600">
                      <p className="font-semibold">
                        {msg.replyTo?.sender?.name || "User"}
                      </p>
                      <p className="truncate opacity-80">{msg.replyTo?.text}</p>
                    </div>
                  )}

                  {/* Text */}
                  {msg.isDeleted ? (
                    <p className="italic opacity-60">Message deleted</p>
                  ) : (
                    <p>{msg.text}</p>
                  )}

                  {/* Time */}
                  <div className="text-[10px] text-right mt-1 opacity-70">
                    {formatTime(createdAt)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/*  Typing Indicator */}
      {isTyping && (
        <div className="flex justify-start">
          <div className="bg-white dark:bg-gray-700 px-4 py-2 rounded-2xl flex gap-1 w-fit">
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300" />
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};

export default ChatMessages;

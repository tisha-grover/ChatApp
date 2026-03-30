import { useState } from "react";
import ChatMessages from "./chatMessages";
import ChatInput from "./chatInput";
import { useChatMessages } from "../../../hooks/useChatMessages";
import ChatHeader from "./chatHeader";

const ChatLayout = ({ chatId, chatType }) => {
  const { messages, sendMessage, editMessage, deleteMessage, isTyping } =
    useChatMessages({ chatId, chatType });

  const [replyMessage, setReplyMessage] = useState(null);

  if (!chatId) {
    return (
      <div className="w-[70%] flex items-center justify-center text-gray-400">
        Select a chat
      </div>
    );
  }

  return (
    <div className="w-[70%] flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <ChatHeader />

      {/* Messages */}
      <ChatMessages
        messages={messages}
        setReplyMessage={setReplyMessage}
        editMessage={editMessage}
        deleteMessage={deleteMessage}
        isTyping={isTyping}
      />

      {/* Input */}
      <ChatInput
        sendMessage={sendMessage}
        replyMessage={replyMessage}
        setReplyMessage={setReplyMessage}
        chatId={chatId}
        chatType={chatType}
      />
    </div>
  );
};

export default ChatLayout;

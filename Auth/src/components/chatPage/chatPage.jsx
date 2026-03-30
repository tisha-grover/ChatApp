import Sidebar from "./sidebar";
import ChatLayout from "./chatWindow/chatLayout";
import { useChat } from "../../context/chatContext";

const ChatPage = () => {
  const { activeChat } = useChat();

  return (
    <div className="flex h-screen bg-white dark:bg-gray-900">
      <Sidebar />

      {activeChat ? (
        <ChatLayout chatId={activeChat.chatId} chatType={activeChat.chatType} />
      ) : (
        <div className="w-[70%] flex items-center justify-center text-gray-400">
          Select a chat or group
        </div>
      )}
    </div>
  );
};

export default ChatPage;

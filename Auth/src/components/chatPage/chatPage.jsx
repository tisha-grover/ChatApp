import Sidebar from "./sidebar";
import ChatLayout from "./chatWindow/chatLayout";
import { useChat } from "../../context/chatContext";
import { useParams } from "react-router-dom";
import { useGetGroupBySlugQuery } from "../../lib/api/groupApi";
import { useEffect } from "react";

const ChatPage = () => {
  const { activeChat, selectGroup } = useChat();
  const { slug } = useParams();

  const { data: group } = useGetGroupBySlugQuery(slug, {
    skip: !slug,
  });

  //  Auto select group from url
  useEffect(() => {
    if (group && slug) {
      selectGroup(group);
    }
  }, [group, slug]);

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

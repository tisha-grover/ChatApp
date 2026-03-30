import { createContext, useContext, useState } from "react";

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [activeChat, setActiveChat] = useState(() => {
    const saved = localStorage.getItem("activeChat");
    return saved ? JSON.parse(saved) : null;
  });

  const selectUser = (user) => {
    const chat = {
      chatId: user?._id || user,
      chatType: "private",
    };

    setActiveChat(chat);
    localStorage.setItem("activeChat", JSON.stringify(chat));
  };

  const selectGroup = (group) => {
    const chat = {
      chatId: group?._id || group,
      chatType: "group",
    };

    setActiveChat(chat);
    localStorage.setItem("activeChat", JSON.stringify(chat));
  };

  const clearChat = () => {
    setActiveChat(null);
    localStorage.removeItem("activeChat");
  };

  return (
    <ChatContext.Provider
      value={{
        activeChat,
        selectUser,
        selectGroup,
        clearChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);

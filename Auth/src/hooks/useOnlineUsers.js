import { useState, useEffect } from "react";
import { useSocket } from "./useSocket";

export const useOnlineUsers = () => {
  const socketRef = useSocket();
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleOnlineUsers = (users) => {
      const ids = users.map((u) => (typeof u === "object" ? u._id : u));
      setOnlineUsers(ids);
    };

    socket.on("onlineUsers", handleOnlineUsers);

    return () => {
      socket.off("onlineUsers", handleOnlineUsers);
    };
  }, [socketRef.current]);

  return onlineUsers;
};

import { useEffect, useState } from "react";
import { getSocket } from "../lib/socket";

let socketInstance = null;

export const useSocket = () => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = getSocket();
    }

    setSocket(socketInstance);
  }, []);

  return socket;
};

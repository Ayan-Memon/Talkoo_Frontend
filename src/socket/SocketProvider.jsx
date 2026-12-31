"use client";

import { createContext, useContext, useEffect } from "react";
import { socket } from "./socket";
import { useSelector } from "react-redux";

const SocketContext = createContext(socket);

export function SocketProvider({ children }) {
  const accessToken = useSelector((state) => state.auth.accessToken);

  useEffect(() => {
    if (!accessToken) {
      socket.disconnect();
      return;
    }

    socket.auth = { token: accessToken };

    if (!socket.connected) {
      socket.connect();
    }
  }, [accessToken]);

  useEffect(() => {
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);

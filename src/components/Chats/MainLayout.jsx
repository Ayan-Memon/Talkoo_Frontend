"use client";
import React, { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Chats } from "./Chats";
import { Conversation } from "./Conversation";
import { useProfile } from "../hooks/useProfile";
import { useSocket } from "@/socket/SocketProvider";
import { useQueryClient } from "@tanstack/react-query";

// text animation varients

export const MainLayout = () => {
  const { data: user } = useProfile();
  const socket = useSocket();
  // selected chat
  const [selectedChat, setSelectedChat] = useState(null);

  const [onlineUsers, setOnlineUsers] = useState([]);

  const queryClient = useQueryClient();

  // sockets
  useEffect(() => {
    if (!user) return;

    const handleOnlineUser = (data) => {
      setOnlineUsers((prev) => [...new Set([...prev, data])]);
    };

    const handleOnlineUsersList = (data) => {
      setOnlineUsers(data);
    };

    const handleUserOffline = (userId) => {
      setOnlineUsers((prev) => prev.filter((user) => user !== userId));
      queryClient.invalidateQueries({ queryKey: ["chats", ""] });
    };

    socket.on("online_user", handleOnlineUser);
    socket.on("online_users_list", handleOnlineUsersList);
    socket.on("user_offline", handleUserOffline);

    return () => {
      socket.off("online_user", handleOnlineUser);
      socket.off("online_users_list", handleOnlineUsersList);
      socket.off("user_offline", handleUserOffline);
    };
  }, [socket, user, queryClient]);

  const handleSelectChat = useCallback((user) => {
    setSelectedChat(user);
  }, []);

  return (
    <>
      <motion.main className="absolute inset-0 flex">
        <Chats
          handleSelectedChat={handleSelectChat}
          selectedChat={selectedChat}
          onlineUsers={onlineUsers}
        />
        <Conversation
          selectedChat={selectedChat}
          handleSelectChat={handleSelectChat}
          onlineUsers={onlineUsers}
        />
      </motion.main>
    </>
  );
};
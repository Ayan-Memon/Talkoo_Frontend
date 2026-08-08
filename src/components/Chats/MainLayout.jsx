"use client";
import { AnimatePresence } from "motion/react";
import React, { useCallback, useEffect, useState } from "react";
import { StartingAnimation } from "./StartingAnimation";
import { motion } from "motion/react";
import { Chats } from "./Chats";
import { Conversation } from "./Conversation";

// text animation varients

export const MainLayout = () => {
  // selected chat
  const [selectedChat, setSelectedChat] = useState(null);
  // starting screen
  const [isStarting, setIsStarting] = useState(true);

  //   starting screen useEffect
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsStarting(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const handleSelectChat = useCallback((user) => {
    setSelectedChat(user);
  }, []);

  return (
    <section className={`relative h-screen overflow-hidden`}>
      <>
        <StartingAnimation isStarting={isStarting} />

        <motion.main
          className="absolute inset-0 flex"
          initial={{ y: "100%" }}
          animate={{
            y: isStarting ? "100%" : 0,
          }}
          transition={{
            duration: 0.8,
            ease: [0.76, 0, 0.24, 1],
          }}
        >
          <Chats handleSelectedChat={handleSelectChat} />
          <Conversation
            selectedChat={selectedChat}
            handleSelectChat={handleSelectChat}
          />
        </motion.main>
      </>
    </section>
  );
};

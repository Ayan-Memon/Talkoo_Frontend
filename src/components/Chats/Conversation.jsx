"use client";
import React, { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Input } from "../ui/input";
import { ArrowLeft, CheckCheckIcon, Plus, X } from "lucide-react";
import Image from "next/image";
import { motion } from "motion/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMessages, sendMessage } from "@/lib/chat.queries";
import { Bubble, BubbleContent } from "../ui/bubble";
import { useProfile } from "../hooks/useProfile";
import { useSocket } from "@/socket/SocketProvider";
import Time from "../common/Time";
import { toast } from "sonner";

// selected Message return
// {data: {conversationId: string, username: string,
// || (this is receiverId) id: string},
//  isConversation: boolean}

export const Conversation = ({
  selectedChat,
  handleSelectChat,
  onlineUsers,
}) => {
  const [message, setMessage] = useState({
    text: "",
    image: "",
  });

  const { data: user } = useProfile();

  const queryClient = useQueryClient();

  const socket = useSocket();

  const bottomRef = useRef(null);

  const lastConversationIdRef = useRef(null);

  const fileInputRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };
  const [loadedImageMessageId, setLoadedImageMessageId] = useState(null);

  const handleChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      toast.error("Please upload profile pic or skip", {
        id: "file_error",
        duration: 3000,
        position: "top-center",
      });
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Max file size is 10mb", {
        id: "file_error",
        duration: 3000,
        position: "top-center",
      });
      e.target.value = "";
      return;
    }

    setMessage((prev) => ({ ...prev, image: file }));
    setPreviewUrl(URL.createObjectURL(file));
  };

  const { data: messages = [], isPending: isPendingMessages } = useQuery({
    queryKey: ["messages", selectedChat?.data?.conversationId],
    queryFn: () => getMessages(selectedChat?.data?.conversationId),
    enabled: !!selectedChat?.data?.conversationId,
    staleTime: 0,
    refetchOnMount: true,
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["send-message"],
    mutationFn: sendMessage,
    onSuccess: (res) => {
      setMessage({
        text: "",
        image: "",
      });
      setPreviewUrl(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Add the sent message immediately so it shows even if the receiver is offline.
      queryClient.setQueryData(
        ["messages", res.conversationId],
        (old = []) => {
          if (old.some((item) => item._id === res.message._id)) return old;
          return [...old, res.message];
        },
      );

      socket.emit("send_message", {
        conversationId: res.conversationId,
        receiverId: selectedChat?.data?.id,
        message: res.message,
        isConversation: selectedChat?.isConversation || false,
      });

      queryClient.invalidateQueries({ queryKey: ["chats", ""] });

      handleSelectChat({
        data: { ...selectedChat.data, conversationId: res.conversationId },
        isConversation: true,
      });
    },
    onError: (error) => {
      toast.error(
        error?.response?.data?.message || "Failed to send message",
        {
          id: "send_message_failed",
          duration: 3000,
          position: "top-center",
        },
      );
    },
  });

  useEffect(() => {
    const conversationId = selectedChat?.data?.conversationId;

    if (!conversationId || !messages.length) return;

    const isNewConversation = lastConversationIdRef.current !== conversationId;

    if (isNewConversation) {
      const lastMessage = messages[messages.length - 1];

      const hasImage = lastMessage?.attachments?.length > 0;

      // Wait for the last image to load before scrolling to the bottom.
      if (hasImage && loadedImageMessageId !== lastMessage?._id) return;

      lastConversationIdRef.current = conversationId;

      // Initial conversation → instantly bottom
      requestAnimationFrame(() => {
        bottomRef.current?.scrollIntoView({
          behavior: "auto",
          block: "end",
        });
      });

      return;
    }

    // Existing conversation → new message
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    });
  }, [messages, loadedImageMessageId, selectedChat?.data?.conversationId]);

  useEffect(() => {
    const handleReceiveMessage = (data) => {
      if (data.conversationId !== selectedChat?.data?.conversationId) return;

      queryClient.setQueryData(
        ["messages", data.conversationId],
        (old = []) => {
          if (old.some((item) => item._id === data.message._id)) return old;
          return [...old, data.message];
        },
      );
    };

    const handleMessageSent = (data) => {
      if (data.conversationId !== selectedChat?.data?.conversationId) return;

      queryClient.setQueryData(
        ["messages", data.conversationId],
        (old = []) => {
          if (old.some((item) => item._id === data.message._id)) return old;
          return [...old, data.message];
        },
      );
    };

    socket.on("receive_message", handleReceiveMessage);
    socket.on("message_sent", handleMessageSent);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
      socket.off("message_sent", handleMessageSent);
    };
  }, [socket, selectedChat, queryClient]);

  useEffect(() => {
    if (!selectedChat) return;

    const handleMessagesRead = (data) => {
      if (data.conversationId !== selectedChat?.data?.conversationId) return;

      queryClient.setQueryData(
        ["messages", data.conversationId],
        (old = []) => {
          return old.map((message) => {
            if (message.sender !== data.senderId) return message;
            if (message.isRead) return message;
            return {
              ...message,
              isRead: true,
              updatedAt: Date.now(),
            };
          });
        },
      );
      queryClient.invalidateQueries({ queryKey: ["chats", ""] });
    };

    socket.on("messages_read", handleMessagesRead);

    socket.emit("mark_as_read", {
      conversationId: selectedChat?.data?.conversationId,
      senderId: selectedChat?.data?.id,
    });

    return () => {
      socket.off("messages_read", handleMessagesRead);
    };
  }, [selectedChat, socket, queryClient, messages]);

  const handleSendMessage = () => {
    if (isPending) return;
    if (!message.text.trim() && !message.image) return;

    if (selectedChat?.isConversation) {
      mutate({
        conversationId: selectedChat?.data?.conversationId,
        text: message.text,
        image: message.image,
      });
    } else {
      mutate({
        receiverId: selectedChat?.data?.id,
        text: message.text,
        image: message.image,
      });
    }
  };
  return (
    <>
      {selectedChat && (
        <section
          className={`${selectedChat ? "max-lg:flex max-lg:z-10" : "max-lg:hidden"} max-lg:absolute h-dvh relative before:absolute before:inset-0 before:bg-[url('/noise.png')] before:opacity-[0.04] before:pointer-events-none w-full flex flex-col  bg-[radial-gradient(circle_at_top_left,rgba(139,92,246,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_35%),linear-gradient(135deg,#f8f5ff,#efe6ff,#f9f6ff)]`}
        >
          {/* upper div */}
          <div className="upper bg-card px-6 py-4 border-b border-neutral-100 flex gap-4 items-center">
            <div
              className="back max-lg:flex lg:hidden justify-centeritems-center"
              onClick={() => handleSelectChat(null)}
            >
              <ArrowLeft className="w-6 h-6" />
            </div>
            <Avatar className="w-14 h-14">
              <AvatarImage
                src={selectedChat?.data.profilePic || "/profile.png"}
                alt={selectedChat?.data.username}
                className={""}
              />

              <AvatarFallback>
                {selectedChat?.data.username.slice(0, 2)}
              </AvatarFallback>

              {/* <AvatarBadge className="bg-green-600 dark:bg-green-800" /> */}
            </Avatar>
            <div className="flex flex-col font-sans">
              <h1 className="font-bold text-xl text-neutral-800">
                {selectedChat?.data?.username}
              </h1>
              <p className="text-sm text-neutral-500">
                {onlineUsers.includes(selectedChat?.data?.id) && "Online"}
                {!onlineUsers.includes(selectedChat?.data?.id) &&
                  selectedChat.data.lastSeen &&
                  "Last seen at "}
                {!onlineUsers.includes(selectedChat?.data?.id) &&
                  selectedChat.data.lastSeen && (
                    <Time createdAt={selectedChat?.data?.lastSeen} />
                  )}
              </p>
            </div>
          </div>
          {/* message div */}
          <div className="middle w-full flex-1 flex flex-col gap-5 py-6 px-6 overflow-y-auto scrollbar-track-neutral-50 scrollbar-thumb-primary scroll-thumb-rounded  scrollbar-thin">
            {messages &&
              messages?.map((message, idx) => {
                const {
                  _id: id,
                  text,
                  sender,
                  createdAt,
                  isRead,
                  attachments,
                } = message;
                const { url, fileName, width, height } = attachments[0] ?? {};

                return (
                  <Bubble
                    key={id}
                    align={sender === user?._id ? "end" : "start"}
                  >
                    <BubbleContent
                      className={`${sender === user?._id ? "bg-primary/80!" : "bg-white/80! text-neutral-800!  py-2!"}`}
                    >
                      {attachments.length !== 0 && (
                        <Image
                          src={url}
                          alt={fileName}
                          width={width}
                          height={height}
                          onLoad={() => {
                            setLoadedImageMessageId(id);
                          }}
                          className="rounded-xl object-cover max-w-[220px] max-h-[320px] md:max-w-[320px] md:max-h-[420px] w-auto h-auto pb-2"
                        />
                      )}
                      <p className={`${attachments.length ? "" : "px-4!"}`}>
                        {text}
                      </p>
                      <div
                        className={`${sender === user?._id ? "ml-auto" : ""} w-max flex items-center gap-2 text-xs ${sender === user?._id ? "text-white/80" : "text-neutral-400"}`}
                      >
                        <Time createdAt={createdAt} />
                        {sender === user?._id && (
                          <span>
                            <CheckCheckIcon
                              size={16}
                              className={
                                isRead ? "text-white" : "text-neutral-300"
                              }
                            />
                          </span>
                        )}
                      </div>{" "}
                    </BubbleContent>
                  </Bubble>
                );
              })}
            <div ref={bottomRef} className="h-4 w-full" />
          </div>
          {/* send message div */}
          <div className="w-full h-max relative end px-6 py-4">
            <input
              ref={fileInputRef}
              type="file"
              hidden
              accept="image/png,image/jpeg,image/jpg,image/webp"
              onChange={handleChange}
            />
            <button
              className="absolute left-10 top-1/2 -translate-y-1/2 flex justify-center items-center cursor-pointer"
              onClick={handleClick}
            >
              <Plus className="text-2xl" />
            </button>
            <Input
              id="message"
              type={"text"}
              placeholder="Type a message"
              autoComplete="off"
              value={message.text}
              onChange={(e) =>
                setMessage((prev) => ({ ...prev, text: e.target.value }))
              }
              onKeyDown={(e) => {
                if (isPending) return;
                if (e.shiftKey && e.key === "Enter") {
                  e.preventDefault();
                  setMessage((prev) => ({
                    ...prev,
                    text: `${prev.text}\n`,
                  }));
                  return;
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              className="pl-12 h-14 md:text-base! text-sm! text-neutral-700 placeholder:text-neutral-400 shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] bg-white ring-0! border-0 font-sans rounded-4xl w-full "
            />
          </div>
          {previewUrl && (
            <div className="absolute inset-0 bg-black/20 backdrop-blur-xl flex flex-col justify-between items-center">
              <Image
                src={previewUrl}
                alt={"image"}
                width={400}
                height={400}
                className="rounded-xl absolute -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 object-cover max-w-[320px] max-h-[320px] md:max-w-[420px] md:max-h-[420px] lg:max-w-[520px] lg:max-h-[520px] w-auto h-auto z-10"
              />
              <button
                className="w-full flex justify-end items-center p-4 z-10 text-white"
                onClick={() => {
                  setPreviewUrl("");
                  setMessage((prev) => ({ ...prev, image: "" }));
                }}
              >
                <X className="w-8 h-8" />
              </button>
              <Input
                id="message"
                type={"text"}
                placeholder="Type a message"
                autoComplete="off"
                value={message.text}
                onChange={(e) =>
                  setMessage((prev) => ({ ...prev, text: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (isPending) return;
                  if (e.shiftKey && e.key === "Enter") {
                    e.preventDefault();
                    setMessage((prev) => ({
                      ...prev,
                      text: `${prev.text}\n`,
                    }));
                    return;
                  }
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="pl-8 h-14 md:text-base! text-sm! text-neutral-700 placeholder:text-neutral-400 bg-white ring-0! border-0 font-sans rounded-4xl w-[80%] mb-18 "
              />
            </div>
          )}
        </section>
      )}

      {!selectedChat && (
        <section
          className={`md-lg:flex max-lg:hidden h-screen w-full flex flex-col bg-primary/5 items-center justify-center`}
        >
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Image
              src={"/sleep.png"}
              alt="sleep"
              width={200}
              height={200}
              className="w-40"
            />
          </motion.div>
          <h1 className="font-semibold text-2xl text-black/90 font-sans">
            Select a conversation
          </h1>
          <p className="text-sm text-black/80 font-sans">
            Choose a chat from the sidebar to start messaging.{" "}
          </p>
        </section>
      )}
    </>
  );
};

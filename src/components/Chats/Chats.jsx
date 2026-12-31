"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";
import { Input } from "../ui/input";
import { IoIosSearch } from "react-icons/io";
import {
  CheckCheckIcon,
  LogOut,
  MessageSquarePlus,
  MoreVertical,
} from "lucide-react";
import { motion } from "motion/react";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "../ui/avatar";
import { getConversations } from "@/lib/chat.queries";
import { searchUsers } from "@/lib/user.queries";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/socket/SocketProvider";
import LastMessageTime from "../common/LastMessageTime";
import { useProfile } from "../hooks/useProfile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { logout } from "@/lib/auth.queries";
import { useDispatch } from "react-redux";
import { logoutCredentials } from "@/store/slices/authSlice";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// #F8F9FB good suggestion for white bg
export const Chats = ({ selectedChat, handleSelectedChat, onlineUsers }) => {
  const socket = useSocket();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const dispatch = useDispatch();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: conversations = [], isPending } = useQuery({
    queryKey: ["chats", ""],
    queryFn: getConversations,
    staleTime: Infinity,
  });

  const { data: userResults = [], isFetching: isSearching } = useQuery({
    queryKey: ["userSearch", debouncedQuery],
    queryFn: () => searchUsers(debouncedQuery),
    enabled: debouncedQuery.trim() !== "",
    staleTime: 30_000,
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationKey: ["logout"],
    mutationFn: logout,

    onSuccess: () => {
      dispatch(logoutCredentials());

      queryClient.removeQueries({
        queryKey: ["user"],
      });

      toast.success("Logout successfully", {
        id: "logout",
        duration: 5000,
        position: "top-center",
      });

      router.replace("/login");
    },

    onError: () => {
      toast.error("Logout attempt failed", {
        id: "logout_failed",
        duration: 5000,
        position: "top-center",
      });
    },
  });

  const data = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (query === "") return conversations;

    const matchedConversations = conversations.filter((chat) =>
      chat.participants?.[0]?.username?.toLowerCase().includes(query),
    );

    const existingParticipantIds = new Set(
      conversations.map((chat) => chat.participants?.[0]?._id),
    );

    const newUserResults = (userResults || []).filter(
      (u) => !existingParticipantIds.has(u._id),
    );

    return [...matchedConversations, ...newUserResults];
  }, [searchQuery, conversations, userResults]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleReceiveMessage = (chatData) => {
      queryClient.setQueryData(["chats", ""], (old = []) => {
        // New conversation
        if (!chatData.isConversation) {
          if (old.some((c) => c._id === chatData.conversation._id)) {
            return old;
          }

          return [chatData.conversation, ...old];
        }

        // Existing conversation
        const index = old.findIndex(
          (chat) => chat._id === chatData.conversationId,
        );

        if (index === -1) return old;

        const updatedConversation = {
          ...old[index],
          latestMessage: [chatData.message],
        };

        if (selectedChat?.data?.conversationId !== chatData.conversationId) {
          updatedConversation.unreadCount =
            (updatedConversation.unreadCount || 0) + 1;
        }

        const newChats = [...old];
        newChats.splice(index, 1);

        return [updatedConversation, ...newChats];
      });
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => {
      socket.off("receive_message", handleReceiveMessage);
    };
  }, [socket, queryClient, selectedChat]);

  return (
    <aside className="flex flex-col w-full h-dvh lg:max-w-110 bg-sidebar border-r border-neutral-200">
      <div className="upper-head font-poppins! text-3xl p-6 font-semibold text-primary w-full flex flex-col gap-4 border-b border-neutral-100">
        <div className="flex justify-between items-center">
          <Image
            src={"/logo.png"}
            alt="Talkoo logo"
            width={200}
            height={200}
            className="w-40"
          />

          <div className="flex items-center gap-2">
            <button className="cursor-pointer p-5 relative hover:bg-primary/5 transition-colors rounded-full">
              <MessageSquarePlus
                size={22}
                className="absolute -translate-1/2 top-1/2 -translate-x-1/2 left-1/2"
              />
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  size="icon"
                  className="size-9 rounded-xl transition-colors focus-visible:text-primary focus-visible:bg-primary/5 hover:bg-primary/5 focus-visible:ring-0! flex justify-center items-center cursor-pointer"
                >
                  <MoreVertical className="size-5" />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-32 rounded-lg shadow-none border-0 ring-1 ring-primary/40 bg-white/95 p-2 backdrop-blur-xl"
              >
                <DropdownMenuItem
                  className="cursor-pointer rounded-md px-3 py-2.5"
                  onClick={() => logoutMutation.mutate()}
                >
                  <LogOut className="size-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="w-full relative h-max">
          <IoIosSearch className="text-2xl absolute left-4 top-1/2 -translate-y-1/2" />

          <Input
            id="search"
            type={"text"}
            placeholder="Search or start a new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
            className="pl-12 h-12 md:text-sm text-xsm! text-neutral-700 placeholder:text-neutral-400 shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] bg-neutral-100 font-sans rounded-4xl w-full"
          />
        </div>
      </div>

      <div className="main-chats h-full overflow-y-scroll scrollbar-track-neutral-50 scrollbar-thumb-primary scroll-thumb-rounded scrollbar-thin px-4 py-2">
        {data.length > 0 &&
          data.map((chat) => (
            <ChatCard
              key={chat?._id}
              chat={chat}
              handleSelectedChat={handleSelectedChat}
              onlineUsers={onlineUsers}
              selectedChat={selectedChat}
            />
          ))}
      </div>
    </aside>
  );
};

const ChatCard = React.memo(function ChatCard({
  chat,
  handleSelectedChat,
  onlineUsers,
  selectedChat,
}) {
  const isConversation = chat.participants ? true : false;
  let data = {};
  const { data: user } = useProfile();

  if (isConversation) {
    data.username = chat.participants[0].username;
    data.id = chat.participants[0]._id;
    data.conversationId = chat._id;
    data.latestMessage = chat.latestMessage[0];
    data.unreadCount = chat.unreadCount;
    data.updatedAt = chat.updatedAt;
    data.lastSeen = chat.participants[0].lastSeen;
  } else {
    data.username = chat.username;
    data.id = chat._id;
  }

  data.profilePic = isConversation
    ? chat.participants[0].profilePic
    : chat.profilePic;

  data.isOnline = onlineUsers.includes(data.id);

  const isSelected = selectedChat?.data.id === data.id;

  const { username, latestMessage, unreadCount } = data;
  const queryClient = useQueryClient();

  return (
    <div
      className={`lower-profile flex gap-4 items-center py-4 px-4 rounded-lg overflow-hidden hover:bg-primary/5 ${
        isSelected ? "bg-primary/5" : ""
      } cursor-pointer w-full`}
      onClick={() => {
        handleSelectedChat({ data, isConversation });

        // Reset unread count locally instead of refetching the whole list
        if (unreadCount > 0) {
          queryClient.setQueryData(["chats", ""], (old = []) =>
            old.map((c) => (c._id === chat._id ? { ...c, unreadCount: 0 } : c)),
          );
        }
      }}
    >
      <Avatar className="w-12 h-12">
        <AvatarImage
          src={data.profilePic || "/profile.png"}
          alt={data.username}
          className={""}
        />

        <AvatarFallback>{username.slice(0, 2)}</AvatarFallback>

        <AvatarBadge
          className={`${
            data.isOnline
              ? "bg-green-600 dark:bg-green-800"
              : "bg-gray-500 dark:bg-gray-600"
          }`}
        />
      </Avatar>

      <div className="flex flex-col font-sans relative w-full min-w-0">
        <div className="flex justify-between gap-1">
          <h1 className="font-medium text-lg text-neutral-800 truncate">
            {username}
          </h1>

          {latestMessage && (
            <LastMessageTime
              className="text-md font-sans text-primary font-medium shrink-0 -m-0.5"
              createdAt={latestMessage.createdAt}
            />
          )}
        </div>

        {latestMessage && (
          <div className="flex items-center gap-1.5 text-sm text-neutral-500 min-w-0">
            <p className="flex-1 truncate">
              {latestMessage.attachments.length !== 0
                ? "Photo"
                : latestMessage.text}
            </p>

            {latestMessage.sender === user?._id && (
              <CheckCheckIcon
                size={16}
                className={`shrink-0 ${
                  latestMessage.isRead ? "text-primary" : "text-neutral-500"
                }`}
              />
            )}
          </div>
        )}

        {unreadCount > 0 && (
          <div className="absolute right-0 top-7 flex h-[22px] w-[34px] items-center justify-center rounded-full bg-primary">
            <p className="text-sm font-medium text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </p>
          </div>
        )}
      </div>
    </div>
  );
});

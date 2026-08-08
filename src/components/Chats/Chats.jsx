import Image from "next/image";
import React from "react";
import { Input } from "../ui/input";
import { IoIosSearch } from "react-icons/io";
import { EllipsisVertical, MessageSquarePlus } from "lucide-react";
import { motion } from "motion/react";
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "../ui/avatar";

export const Chats = ({ handleSelectedChat }) => {
  // #F8F9FB good suggestion for white bg
  return (
    <aside className="flex flex-col w-full max-w-110 bg-white  border-r border-neutral-200">
      <div className="upper-head font-poppins! text-3xl p-6 font-semibold text-primary w-full flex flex-col gap-4 border-b border-neutral-100">
        <div className="flex justify-between items-center">
          <Image
            src={"/logo.png"}
            alt="Talkoo logo"
            width={200}
            height={200}
            className="w-40"
          />
          <div className="flex gap-2">
            <button className="cursor-pointer p-5 relative hover:bg-primary/5 transition-colors rounded-full">
              <MessageSquarePlus
                size={22}
                className="absolute -translate-1/2 top-1/2 -translate-x-1/2 left-1/2"
              />
            </button>
            <button className="cursor-pointer p-5 relative  hover:bg-primary/5 transition-colors rounded-full">
              <EllipsisVertical
                size={22}
                className="absolute -translate-1/2 top-1/2 -translate-x-1/2 left-1/2"
              />
            </button>
          </div>
        </div>
        <div className="w-full relative h-max">
          <IoIosSearch className="text-2xl absolute left-4 top-1/2 -translate-y-1/2" />
          <Input
            id=""
            type={"text"}
            placeholder="Search or start a new chat"
            autoComplete="off"
            className="pl-12 h-12 md:text-sm text-xsm! text-neutral-700 placeholder:text-neutral-400 shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] bg-neutral-100 font-sans rounded-4xl w-full "
          />
        </div>
      </div>
      <div className="main-chats h-full overflow-y-scroll scrollbar-track-neutral-50 scrollbar-thumb-primary scroll-thumb-rounded  scrollbar-thin  px-4 py-2">
        {/* make random chat cards with random names and last messages */}
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Kevin"}
          lastMessage={"hi"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Aryan"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Kevin"}
          lastMessage={"hi"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Aryan"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Kevin"}
          lastMessage={"hi"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Aryan"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
        <ChatCard
          name={"Ayush"}
          lastMessage={"Hello"}
          profile={""}
          handleSelectedChat={handleSelectedChat}
        />
      </div>
    </aside>
  );
};

const ChatCard = ({ name, lastMessage, profile, handleSelectedChat }) => {
  return (
    <div
      className="lower-profile flex gap-4 items-center py-4 px-4 rounded-lg overflow-hidden hover:bg-primary/5 cursor-pointer "
      onClick={() => handleSelectedChat({ name })}
    >
      <Avatar className="w-12 h-12 grayscale">
        <AvatarImage
          src="https://github.com/shadcn.png"
          alt="@shadcn"
          className={""}
        />
        <AvatarFallback>AY</AvatarFallback>
        <AvatarBadge className="bg-green-600 dark:bg-green-800" />
      </Avatar>
      <div className="flex flex-col font-sans">
        <h1 className="font-medium text-lg text-neutral-800">{name}</h1>
        <p className="text-sm text-neutral-500">{lastMessage}</p>
      </div>
    </div>
  );
};

// {/* <div className="lower-profile flex gap-4 items-center p-6 border-t border-neutral-100 ">
//   <Avatar className="w-16 h-16">
//     <AvatarImage
//       src="https://github.com/shadcn.png"
//       alt="@shadcn"
//       className={""}
//     />
//     <AvatarFallback>AY</AvatarFallback>
//     {/* <AvatarBadge className="bg-green-600 dark:bg-green-800" /> */}
//   </Avatar>
//   <div className="flex flex-col font-sans">
//     <h1 className="font-semibold text-xl text-neutral-800">
//       Ayush Kumar
//     </h1>
//     <p className="text-sm text-neutral-500">@ayush_kumar</p>
//   </div>
// </div> */}

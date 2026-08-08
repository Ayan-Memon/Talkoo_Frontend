import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Input } from "../ui/input";
import { Plus } from "lucide-react";

export const Conversation = ({ selectedChat }) => {
  return (
    <section className="h-screen w-full flex flex-col bg-primary/5">
      <div className="upper bg-white px-6 py-4 border-b border-neutral-100 flex gap-4 items-center">
        <Avatar className="w-14 h-14">
          <AvatarImage
            src="https://github.com/shadcn.png"
            alt="@shadcn"
            className={""}
          />
          <AvatarFallback>AY</AvatarFallback>
          {/* <AvatarBadge className="bg-green-600 dark:bg-green-800" /> */}
        </Avatar>
        <div className="flex flex-col font-sans">
          <h1 className="font-bold text-xl text-neutral-800">
            {selectedChat?.name}
          </h1>
          <p className="text-sm text-neutral-500">Online</p>
        </div>
      </div>
      <div className="middle h-full w-full"></div>
      <div className="w-full h-max relative end px-6 py-4">
        <Plus className="text-2xl absolute left-10 top-1/2 -translate-y-1/2" />
        <Input
          id="message"
          type={"text"}
          placeholder="Type a message"
          autoComplete="off"
          className="pl-12 h-14 md:text-base! text-sm! text-neutral-700 placeholder:text-neutral-400 shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] ring-0! border-0   bg-white font-sans rounded-4xl w-full "
        />
      </div>
    </section>
  );
};

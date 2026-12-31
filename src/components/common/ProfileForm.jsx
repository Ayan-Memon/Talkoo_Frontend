"use client";
import React, { useState } from "react";
import { Card } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Camera, LogOut } from "lucide-react";
import { Input } from "../ui/input";
import { Field, FieldLabel } from "../ui/field";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "@/lib/user.queries";
import { useProfile } from "../hooks/useProfile";

export const ProfileForm = () => {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // user
  const { data: user } = useProfile();

  // router
  const router = useRouter();
  const queryClient = useQueryClient();

  // mutation
  const { mutate: update, isPending } = useMutation({
    mutationKey: ["update-profile"],
    mutationFn: updateProfile,
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["user"], updatedUser);
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success("Profile Updated Successfully", {
        id: "porfile_updated",
        duration: 3000,
        position: "top-center",
      });
      router.replace("/");
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Profile update failed",
        {
          id: "profile_update_failed",
          duration: 3000,
          position: "top-center",
        },
      );
    },
  });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      toast.error("Please upload profile pic or skip", {
        id: "file_error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Max file size is 10mb", {
        id: "file_error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    setImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!image) {
      toast.error("Please upload profile pic or skip", {
        id: "file_error",
        duration: 3000,
        position: "top-center",
      });
      return;
    }

    const formData = new FormData();

    formData.append("image", image);

    update(formData);
  };

  return (
    <>
      <section className="absolute inset-0 flex px-4 py-4 bg-transparent!">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-white" />
          <div className="absolute -top-32 -left-40 h-[1500px] w-[500px] rounded-full bg-sky-300/50 blur-[140px]" />
          <div className="absolute -top-28 right-0 h-[1450px] w-[450px] rounded-full bg-indigo-400/40 blur-[140px]" />
          <div className="absolute top-24 left-1/2 h-[1280px] w-[280px] -translate-x-1/2 rounded-full bg-pink-200/40 blur-[120px]" />
          <div className="absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-white via-white/90 to-transparent" />
        </div>
        <Card
          className={`max-w-100 w-full m-auto h-max bg-white/80! px-4 backdrop-blur-xl! shadow-lg! border-white/30! ring-0 `}
        >
          <div className={`input-box w-max mx-auto relative cursor-pointer`}>
            <Avatar
              className={`w-25 h-25 bg-card ring-2 mx-auto ring-primary/60 mt-1`}
            >
              <AvatarImage src={previewUrl || ""} />
              <AvatarFallback className={`bg-neutral-50!`}>
                Profile Pic
              </AvatarFallback>
            </Avatar>

            {/* icons camera */}
            <Camera
              fill="#FFF"
              className="absolute w-8 h-8 text-primary bottom-2 -right-2 "
            />

            {/* input  */}
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              title=""
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 rounded-full"
            />
          </div>
          <Field className={``}>
            <FieldLabel htmlFor="profile-form-usename">Username</FieldLabel>
            <Input
              id="profile-form-usename"
              type={"text"}
              placeholder={user?.username}
              autoComplete="off"
              autoCapitalize="off"
              className="h-12 md:text-sm text-xsm bg-neutral-100! placeholder:text-neutral-600! ring-2 ring-primary"
              disabled={true}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="profile-form-email">Email</FieldLabel>
            <Input
              id="profile-form-email"
              type={"text"}
              placeholder={user?.email}
              autoComplete="off"
              autoCapitalize="off"
              className="h-12 md:text-sm text-xsm bg-neutral-100! placeholder:text-neutral-600! ring-2 ring-primary"
              disabled={true}
            />
          </Field>
          <Button
            className={`w-full h-12 cursor-pointer`}
            onClick={handleSubmit}
            disabled={isPending}
          >
            Continue
          </Button>
        </Card>
        <Button
          className={`absolute px-6 right-4 bottom-4 h-12 cursor-pointer bg-white text-muted-foreground shadow-sm flex gap-2 items-center hover:bg-neutral-50`}
          onClick={() => router.push("/")}
        >
          Skip{" "}
          <span>
            <LogOut className="w-6 h-6 text-black/90 " />
          </span>{" "}
        </Button>
      </section>
    </>
  );
};

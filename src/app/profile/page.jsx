import { ProfileForm } from "@/components/common/ProfileForm";
import React from "react";

const SITE_URL = process.env.NEXT_FRONTEND_URL || "https://talkoo.vercel.app";

export const metadata = {
  title: "Profile",
  description:
    "Create your Talokoo account to start secure real-time messaging with friends and groups.",

  alternates: {
    canonical: `${SITE_URL}/profile`,
  },

  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

const page = () => {
  return <ProfileForm />;
};

export default page;

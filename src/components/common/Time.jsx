"use client";

import { useEffect, useState } from "react";

const getMessageTime = (createdAt) => {
  const now = new Date();
  const date = new Date(createdAt);

  const diff = now.getTime() - date.getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  // Less than 24 hours
  if (diff < oneDay) {
    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDay = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const dayDiff = Math.floor((today - messageDay) / oneDay);

  if (dayDiff === 1) {
    return "Yesterday";
  }

  if (dayDiff < 7) {
    return date.toLocaleDateString([], {
      weekday: "long",
    });
  }

  return date.toLocaleDateString();
};

const getNextUpdateDelay = (createdAt) => {
  const now = new Date();
  const date = new Date(createdAt);

  const diff = now.getTime() - date.getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  if (diff < oneDay) {
    return 60 * 1000; // Update every minute
  }

  if (diff < 7 * oneDay) {
    return oneDay; // Update once a day
  }

  return null; // No more updates needed
};

export default function Time({ createdAt, className }) {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    let timeoutId;

    const schedule = () => {
      const delay = getNextUpdateDelay(createdAt);

      if (!delay) return;

      timeoutId = setTimeout(() => {
        forceUpdate((prev) => prev + 1);
        schedule();
      }, delay);
    };

    schedule();

    return () => clearTimeout(timeoutId);
  }, [createdAt]);

  return <span className={className}>{getMessageTime(createdAt)}</span>;
}

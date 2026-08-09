"use client";

import { useEffect, useState } from "react";

const getTimeText = (createdAt) => {
  const diff = Date.now() - new Date(createdAt).getTime();

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (seconds < 60) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return new Date(createdAt).toLocaleDateString();
};

const getNextUpdateDelay = (createdAt) => {
  const diff = Date.now() - new Date(createdAt).getTime();

  switch (true) {
    case diff < 60 * 1000:
      return 1000; // every second

    case diff < 5 * 60 * 1000:
      return 60 * 1000; // every minute

    case diff < 60 * 60 * 1000:
      return 5 * 60 * 1000; // every 5 min

    case diff < 24 * 60 * 60 * 1000:
      return 60 * 60 * 1000; // every hour

    default:
      return null; // no updates needed
  }
};

export default function LastMessageTime({ createdAt, className }) {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    let timeoutId;

    const schedule = () => {
      const delay = getNextUpdateDelay(createdAt);

      if (!delay) return;

      timeoutId = setTimeout(() => {
        forceUpdate((prev) => prev + 1);

        // Calculate next delay again
        schedule();
      }, delay);
    };

    schedule();

    return () => clearTimeout(timeoutId);
  }, [createdAt]);

  return (
    <span className={className && className}>{getTimeText(createdAt)}</span>
  );
}

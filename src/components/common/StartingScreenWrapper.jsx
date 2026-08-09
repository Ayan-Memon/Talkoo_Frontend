"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { StartingAnimation } from "./StartingAnimation";
import { useProfile } from "../hooks/useProfile";

const MIN_DISPLAY_MS = 1100;

const protectedRoutes = ["/", "/profile"];
const authRoutes = ["/login", "/signup"];

export function StartingScreenWrapper({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isPending, isAuthenticated, isUnauthenticated } = useProfile();

  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_DISPLAY_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isPending || (!isAuthenticated && !isUnauthenticated)) return;

    if (isUnauthenticated && protectedRoutes.includes(pathname)) {
      setIsRedirecting(true);
      router.replace("/signup");
      return;
    }

    if (isAuthenticated && authRoutes.includes(pathname)) {
      setIsRedirecting(true);
      router.replace("/");
      return;
    }

    setIsRedirecting(false);
  }, [
    isAuthenticated,
    isPending,
    isUnauthenticated,
    pathname,
    router,
  ]);

  const authResolved = isAuthenticated || isUnauthenticated;

  const isStarting =
    !authResolved || !minTimeElapsed || isRedirecting;

  const canRenderPage = !isStarting;

  return (
    <>
      <StartingAnimation isStarting={isStarting} />

      {canRenderPage && (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.5,
            delay: 0.2,
            ease: "easeInOut",
          }}
        >
          <section className="relative h-dvh">{children}</section>
        </motion.main>
      )}
    </>
  );
}
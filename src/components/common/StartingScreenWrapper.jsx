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

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_DISPLAY_MS);

    return () => clearTimeout(timer);
  }, []);

  const shouldRedirectToSignup =
    isUnauthenticated && protectedRoutes.includes(pathname);
  const shouldRedirectToHome =
    isAuthenticated && authRoutes.includes(pathname);

  useEffect(() => {
    if (isPending || (!isAuthenticated && !isUnauthenticated)) return;

    if (shouldRedirectToSignup) {
      router.replace("/signup");
      return;
    }

    if (shouldRedirectToHome) {
      router.replace("/");
    }
  }, [
    isAuthenticated,
    isPending,
    isUnauthenticated,
    pathname,
    router,
    shouldRedirectToSignup,
    shouldRedirectToHome,
  ]);

  const authResolved = isAuthenticated || isUnauthenticated;

  const isStarting =
    !authResolved ||
    !minTimeElapsed ||
    shouldRedirectToSignup ||
    shouldRedirectToHome;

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
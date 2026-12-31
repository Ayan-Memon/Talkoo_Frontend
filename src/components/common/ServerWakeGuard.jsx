"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Moon, RefreshCw } from "lucide-react";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const WAKE_URL = `${API_URL}/wake`;

const CHECK_TIMEOUT_MS = 15000;
const RECHECK_INTERVAL_MS = 5 * 60 * 1000;
const MIN_RECHECK_GAP_MS = 30 * 1000;

async function isServerAwake() {
  if (!API_URL) return true;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

  try {
    const res = await fetch(WAKE_URL, {
      method: "GET",
      mode: "cors",
      cache: "no-store",
      credentials: "omit",
      headers: { Accept: "text/html" },
      signal: controller.signal,
    });

    // A sleeping server responds with a 5xx (usually 500) or fails at network level.
    return res.ok && res.status < 500;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export function ServerWakeGuard() {
  const [isSleeping, setIsSleeping] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const checkingRef = useRef(false);
  const lastCheckRef = useRef(0);
  const mountedRef = useRef(false);

  const checkServer = useCallback(async (force = false) => {
    if (!API_URL || checkingRef.current) return;

    const now = Date.now();
    if (!force && now - lastCheckRef.current < MIN_RECHECK_GAP_MS) return;

    lastCheckRef.current = now;
    checkingRef.current = true;

    if (mountedRef.current) setIsChecking(true);

    const awake = await isServerAwake();
    checkingRef.current = false;

    if (!mountedRef.current) return;

    setIsChecking(false);
    setIsSleeping(!awake);
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    const initialTimer = window.setTimeout(() => {
      void checkServer(true);
    }, 0);

    const interval = window.setInterval(() => {
      void checkServer();
    }, RECHECK_INTERVAL_MS);

    const handleFocus = () => {
      void checkServer();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkServer();
      }
    };

    const handleWakeCheck = () => {
      void checkServer(true);
    };

    const handlePageShow = () => {
      void checkServer(true);
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("online", handleWakeCheck);
    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("talkoo:server-unreachable", handleWakeCheck);

    return () => {
      mountedRef.current = false;
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("online", handleWakeCheck);
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener(
        "talkoo:server-unreachable",
        handleWakeCheck,
      );
    };
  }, [checkServer]);

  return (
    <AnimatePresence>
      {isSleeping && (
        <motion.div
          key="server-wake-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="server-wake-title"
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#18181b]/35 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-[#ece7ff] bg-[radial-gradient(circle_at_top_left,rgba(139,92,246,0.18),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.14),transparent_42%),linear-gradient(135deg,#fcfbff,#f5f3ff,#efe9ff)] p-7 text-center shadow-[0_30px_80px_-28px_rgba(109,40,217,0.55)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[url('/noise.png')] opacity-[0.04]"
            />

            <div className="relative">
              <div className="mb-5 flex justify-center">
                <Image
                  src="/logo.png"
                  alt="Talkoo"
                  width={132}
                  height={52}
                  className="h-auto w-32"
                  priority
                />
              </div>

              <div className="relative mx-auto mb-6 flex size-22 items-center justify-center">
                <span className="absolute inset-0 rounded-full bg-primary/20 blur-xl" />
                <motion.span
                  className="absolute inset-0 rounded-full border border-primary/20"
                  animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0, 0.7] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <div className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white shadow-[0_18px_40px_-12px_rgba(139,92,246,0.7)]">
                  <Moon className="size-9" fill="currentColor" />
                </div>
              </div>

              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-secondary px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[#6d28d9] uppercase">
                <span className="size-2 rounded-full bg-amber-400 shadow-[0_0_0_4px_rgba(251,191,36,0.18)]" />
                Connection interrupted
              </div>

              <h2
                id="server-wake-title"
                className="font-poppins text-2xl font-bold tracking-tight text-neutral-900 sm:text-[28px]"
              >
                Server is sleeping
              </h2>

              <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-neutral-500">
                Talkoo&apos;s server went idle and took a short nap. Wake it up
                to continue chatting &mdash; you&apos;ll be brought right back.
              </p>

              <div className="mt-4 rounded-2xl border border-primary/15 bg-white/65 px-4 py-3 text-xs leading-relaxed text-neutral-500">
                The server sleeps after{" "}
                <span className="font-semibold text-neutral-700">
                  30 minutes of inactivity
                </span>
                . A quick visit to the wake page brings it back online.
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href={WAKE_URL}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8b5cf6] to-[#7c3aed] px-5 text-[15px] font-semibold text-white shadow-[0_16px_34px_-14px_rgba(124,58,237,0.85)] transition-all duration-200 hover:-translate-y-px hover:from-[#7c3aed] hover:to-[#6d28d9] hover:shadow-[0_20px_38px_-14px_rgba(124,58,237,0.95)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/40 active:translate-y-0"
                >
                  Wake up server
                  <ArrowUpRight className="size-[18px]" />
                </a>

                <button
                  type="button"
                  onClick={() => checkServer(true)}
                  disabled={isChecking}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 text-sm font-medium text-neutral-500 transition-colors hover:bg-primary/5 hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    className={`size-4 ${isChecking ? "animate-spin" : ""}`}
                  />
                  {isChecking ? "Checking..." : "Check again"}
                </button>
              </div>

              <p className="mt-4 text-[11.5px] leading-relaxed text-neutral-400">
                You&apos;ll be redirected back to Talkoo automatically once the
                server wakes up.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

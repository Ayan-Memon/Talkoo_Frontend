"use client";
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";

const BRAND_PURPLE = "#6C5CE7";

export const StartingAnimation = ({ isStarting }) => {
  return (
    <AnimatePresence>
      {isStarting && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col justify-center items-center overflow-hidden"
          style={{
            background: `radial-gradient(circle at 50% 40%, #ffffff 0%, #f4f2ff 55%, #ece8ff 100%)`,
          }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.6,
            ease: "easeInOut",
          }}
        >
          <motion.div
            className="absolute rounded-full blur-3xl"
            style={{
              width: 260,
              height: 260,
              background: BRAND_PURPLE,
              opacity: 0.18,
            }}
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.15, 0.28, 0.15],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <motion.div
            className="relative flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.svg
              width={168}
              height={168}
              viewBox="0 0 168 168"
              className="absolute"
              animate={{ rotate: 360 }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <circle
                cx="84"
                cy="84"
                r="78"
                fill="none"
                stroke={BRAND_PURPLE}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="120 370"
                opacity="0.55"
              />
            </motion.svg>

            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src="/logo.png"
                alt="Talkoo"
                width={120}
                height={120}
                priority
                className="drop-shadow-[0_8px_24px_rgba(108,92,231,0.35)]"
              />
            </motion.div>
          </motion.div>

          {/* Minimal loading indicator */}
          <motion.div
            className="absolute bottom-16 flex gap-1.5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-2 h-2 rounded-full"
                style={{ background: BRAND_PURPLE }}
                animate={{
                  y: [0, -6, 0],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.15,
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

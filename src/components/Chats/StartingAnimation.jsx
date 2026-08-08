"use client";
import React from "react";
import { motion } from "motion/react";

// text animation varien
const container = {
  animate: {
    transition: {
      staggerChildren: 0.05,
      duration: 0.3,
    },
  },
};

const child = {
  initial: {
    opacity: 0,
    y: 20,
    filter: "blur(10px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
  },
};

export const StartingAnimation = ({ isStarting }) => {
  return (
    <>
      <motion.div
        className="absolute inset-0 z-50 bg-white flex justify-center items-center "
        animate={{
          y: isStarting ? 0 : "-100%",
        }}
        transition={{
          duration: 0.8,
          ease: [0.76, 0, 0.24, 1],
        }}
      ></motion.div>
    </>
  );
};

// <motion.div variants={container} initial="initial" animate="animate">
//   {"Welcome to Talkoo Chat App".split("").map((letter, idx) => (
//     <motion.span
//       variants={child}
//       key={idx}
//       className="text-4xl font-semibold text-primary font-inter inline-block"
//     >
//       {letter === " " ? "\u00A0" : letter}
//     </motion.span>
//   ))}
// </motion.div>

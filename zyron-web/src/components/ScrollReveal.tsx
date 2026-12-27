"use client";

import React from "react";
import { motion } from "framer-motion";

interface ScrollRevealProps {
  children: React.ReactNode;
  direction?: "up" | "left" | "right" | "open";
  delay?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  direction = "up",
  delay = 0,
  className = "",
}: ScrollRevealProps) {
  const initial =
    direction === "left"
      ? { opacity: 0, x: -28 }
      : direction === "right"
      ? { opacity: 0, x: 28 }
      : direction === "open"
      ? { opacity: 0, scaleY: 0.92, y: 14 }
      : { opacity: 0, y: 24 };

  return (
    <motion.div
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0, scaleY: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      style={direction === "open" ? { transformOrigin: "top center" } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

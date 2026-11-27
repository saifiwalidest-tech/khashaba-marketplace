import React from "react";
import { motion, useScroll } from "motion/react";
import { cn } from "../../lib/utils";

export function ScrollProgress({ className, ...props }) {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-linear-to-r from-[#173F35] via-[#4C956C] to-[#BA824A]",
        className
      )}
      style={{
        scaleX: scrollYProgress,
      }}
      {...props}
    />
  );
}

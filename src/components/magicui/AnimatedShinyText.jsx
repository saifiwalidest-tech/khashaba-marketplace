import React from "react";
import { cn } from "../../lib/utils";

export function AnimatedShinyText({
  children,
  className,
  shimmerWidth = 120,
  ...props
}) {
  return (
    <span
      style={{
        "--shiny-width": `${shimmerWidth}px`,
      }}
      className={cn(
        "inline-flex items-center gap-1.5 text-[#F5F1E8]/90",
        "animate-shiny-text bg-size-[var(--shiny-width)_100%] bg-clip-text bg-position-[0_0] bg-no-repeat [transition:background-position_1s_cubic-bezier(.6,.6,0,1)_infinite]",
        "bg-linear-to-r from-transparent via-white via-50% to-transparent",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

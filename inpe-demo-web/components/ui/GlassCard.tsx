// components/ui/GlassCard.tsx
"use client";

import { ReactNode } from "react";
import clsx from "clsx";

interface Props {
  children: ReactNode;
  className?: string;
  borderColor?: string;
}

export function GlassCard({ children, className, borderColor }: Props) {
  return (
    <div
      className={clsx(
        "rounded-xl backdrop-blur-md shadow-lg",
        "bg-white/[0.04] border border-white/10",
        className
      )}
      style={borderColor ? { borderColor } : undefined}
    >
      {children}
    </div>
  );
}
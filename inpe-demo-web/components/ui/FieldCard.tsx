// components/ui/FieldCard.tsx
"use client";

import { ReactNode } from "react";
import clsx from "clsx";

interface Props {
  label: string;
  value: string | number | null | undefined;
  badge?: ReactNode;
  className?: string;
}

export function FieldCard({ label, value, badge, className }: Props) {
  const displayValue =
    value === null || value === undefined || value === ""
      ? "No extraído / No indica"
      : String(value);

  return (
    <div
      className={clsx(
        "rounded-md border border-white/10 bg-white/[0.025] p-2.5",
        className
      )}
    >
      <p className="text-[10px] font-semibold tracking-wider text-textsecondary">
        {label}
      </p>
      <div className="mt-1 flex items-center gap-2">
        <p className="flex-1 text-[13px] font-medium text-white">
          {displayValue}
        </p>
        {badge}
      </div>
    </div>
  );
}
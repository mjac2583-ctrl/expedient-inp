// components/Header.tsx
"use client";

import { JusticeScalesIcon } from "./icons/JusticeScalesIcon";
import { GlassCard } from "./ui/GlassCard";

export function Header() {
  return (
    <GlassCard className="p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        {/* Logo group */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-lg border"
            style={{
              background:
                "linear-gradient(135deg, #1E3A8A 0%, #1E40AF 100%)",
              borderColor: "rgba(245, 158, 11, 0.3)",
            }}
          >
            <JusticeScalesIcon size={28} color="#F59E0B" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white">INPE</span>
              <span className="rounded bg-red-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
                POC
              </span>
            </div>
            <p className="text-xs text-textsecondary">
              Sistema de Extracción Inteligente de Expedientes
            </p>
          </div>
        </div>

        {/* Status badge */}
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5">
          <div className="h-2 w-2 animate-pulse rounded-full bg-successc" />
          <span className="text-xs font-semibold text-gray-200">
            Modelo: GPT-OSS 120B | Cerebras Inference
          </span>
        </div>
      </div>
    </GlassCard>
  );
}
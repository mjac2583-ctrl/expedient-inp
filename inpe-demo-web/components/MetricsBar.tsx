// components/MetricsBar.tsx
"use client";

import { motion } from "framer-motion";
import { GlassCard } from "./ui/GlassCard";

interface Props {
  paginas: number;
  tiempo: number;
  tokens: number;
  confianza: number; // 0..1
}

export function MetricsBar({ paginas, tiempo, tokens, confianza }: Props) {
  const confianzaPct = Math.round(confianza * 100);
  const badgeText =
    confianzaPct >= 90 ? "Sólida" : confianzaPct >= 70 ? "Aceptable" : "Baja";
  const badgeColor =
    confianzaPct >= 90
      ? "#10B981"
      : confianzaPct >= 70
      ? "#F59E0B"
      : "#EF4444";

  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
      <MetricCard label="Páginas procesadas" value={paginas.toString()} />
      <MetricCard label="Tiempo total" value={`${tiempo.toFixed(1)}s`} />
      <MetricCard label="Tokens utilizados" value={tokens.toLocaleString()} />
      <MetricCard
        label="Confianza global"
        value={`${confianzaPct}%`}
        badge={{ text: badgeText, color: badgeColor }}
      />
    </div>
  );
}

function MetricCard({
  label,
  value,
  badge,
}: {
  label: string;
  value: string;
  badge?: { text: string; color: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <GlassCard className="p-3">
        <p className="text-[11px] font-medium text-textsecondary">{label}</p>
        <div className="mt-1 flex items-center gap-1.5">
          <p className="text-[18px] font-bold text-white">{value}</p>
          {badge && (
            <span
              className="rounded border px-1.5 py-0.5 text-[9px] font-bold"
              style={{
                color: badge.color,
                borderColor: `${badge.color}66`,
                backgroundColor: `${badge.color}33`,
              }}
            >
              {badge.text}
            </span>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
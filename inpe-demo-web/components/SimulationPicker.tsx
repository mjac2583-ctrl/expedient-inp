// components/SimulationPicker.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { PdfIcon } from "./icons/PdfIcon";
import type { SimulatedFile } from "@/types/expediente";

interface Props {
  visible: boolean;
  files: SimulatedFile[];
  onSelect: (file: SimulatedFile) => void;
  onClose: () => void;
}

export function SimulationPicker({ visible, files, onSelect, onClose }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 px-4"
          >
            <div className="rounded-2xl border border-white/10 bg-slate-800 p-5 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-white">
                  Seleccionar Expediente (Simulador)
                </h2>
                <button
                  onClick={onClose}
                  className="rounded-full p-1.5 transition hover:bg-white/10"
                >
                  <X size={20} className="text-white" />
                </button>
              </div>

              <p className="mb-4 text-xs text-textsecondary">
                Selecciona uno de los expedientes peruanos de fojas simuladas
                para cargar la estructura y examinar la extracción con IA:
              </p>

              <div className="flex flex-col gap-2">
                {files.map((f) => (
                  <button
                    key={f.name}
                    onClick={() => onSelect(f)}
                    className="flex w-full items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-2.5 text-left transition hover:border-gold/40 hover:bg-white/10"
                  >
                    <PdfIcon size={34} />
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-[13px] font-bold text-white">
                          {f.name}
                        </p>
                        <span className="ml-2 shrink-0 text-[11px] font-semibold text-gold">
                          {f.size}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-textsecondary">
                        {f.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
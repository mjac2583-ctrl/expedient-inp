// components/UploadZone.tsx
"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCcw, Play, X } from "lucide-react";
import { FileUpIcon } from "./icons/FileUpIcon";
import { PdfIcon } from "./icons/PdfIcon";
import { GlassCard } from "./ui/GlassCard";

interface Props {
  isFileSelected: boolean;
  fileName: string | null;
  fileSize: string | null;
  isProcessing: boolean;
  onOpenPicker: () => void;
  onRemoveFile: () => void;
  onProcess: () => void;
}

export function UploadZone({
  isFileSelected,
  fileName,
  fileSize,
  isProcessing,
  onOpenPicker,
  onRemoveFile,
  onProcess,
}: Props) {
  return (
    <GlassCard className="p-4">
      <div className="flex flex-col gap-3.5">
        {/* Drop area */}
        <button
          onClick={onOpenPicker}
          disabled={isProcessing}
          className="group flex w-full flex-col items-center gap-2.5 rounded-xl border-2 border-dashed border-white/30 bg-white/[0.02] px-4 py-8 transition hover:border-gold hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileUpIcon size={42} />
          <p className="text-[15px] font-medium text-white">
            Arrastra el PDF aquí o haz clic para seleccionar
          </p>
          <p className="text-center text-[11px] text-textsecondary">
            Formatos permitidos: PDF de expedientes fiscales, resoluciones o
            sentencias judiciales de Perú (Simulado)
          </p>
        </button>

        {/* Sample button */}
        <button
          onClick={onOpenPicker}
          disabled={isProcessing}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-navy text-white transition hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCcw size={18} className="text-gold" />
          <span className="text-[13px] font-semibold">
            Usar expediente de prueba
          </span>
        </button>

        {/* Selected file card */}
        <AnimatePresence>
          {isFileSelected && fileName && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div
                className="flex items-center justify-between rounded-lg border bg-white/10 p-3"
                style={{ borderColor: "rgba(245, 158, 11, 0.3)" }}
              >
                <div className="flex items-center gap-2.5">
                  <PdfIcon size={34} />
                  <div>
                    <p className="text-[14px] font-bold text-white">
                      {fileName}
                    </p>
                    <p className="text-[11px] text-textsecondary">
                      {fileSize ?? "—"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onRemoveFile}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/20 transition hover:bg-red-500/40"
                >
                  <X size={16} className="text-red-400" />
                </button>
              </div>

              {!isProcessing && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  onClick={onProcess}
                  className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gold text-darkbg shadow-lg shadow-gold/30 transition hover:bg-amber-400"
                >
                  <Play size={20} fill="#0F172A" />
                  <span className="text-[15px] font-bold">
                    Extraer Datos Judiciales
                  </span>
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
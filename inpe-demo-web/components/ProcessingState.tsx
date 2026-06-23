// components/ProcessingState.tsx
"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { GlassCard } from "./ui/GlassCard";

interface Props {
  visible: boolean;
  currentStep: number; // 0=idle, 1=lectura, 2=clasificación, 3=extracción, 4=done
  progress: number; // 0..1
}

const STEPS = [
  { id: 1, text: "📖 Leyendo PDF y extrayendo fojas físicas..." },
  { id: 2, text: "🔍 Clasificando hojas en categorías judicial-INPE..." },
  { id: 3, text: "🧠 Extrayendo 16 campos clave con IA (OCR + Model)..." },
];

export function ProcessingState({ visible, currentStep, progress }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <GlassCard
            className="p-5"
            borderColor="rgba(59, 130, 246, 0.3)"
          >
            <div className="flex flex-col gap-4">
              <h3 className="text-[15px] font-semibold text-gold">
                Procesando Expediente con Inteligencia Artificial...
              </h3>

              {/* Progress bar */}
              <div className="flex flex-col gap-1">
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-navy-light"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.3, ease: "linear" }}
                  />
                </div>
                <p className="text-right text-[11px] text-textsecondary">
                  {Math.round(progress * 100)}% completado
                </p>
              </div>

              {/* Steps */}
              <div className="flex flex-col gap-3 px-1">
                {STEPS.map((step) => (
                  <StepRow
                    key={step.id}
                    indexStep={step.id}
                    text={step.text}
                    currentStep={currentStep}
                  />
                ))}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StepRow({
  indexStep,
  text,
  currentStep,
}: {
  indexStep: number;
  text: string;
  currentStep: number;
}) {
  const isCompleted = currentStep > indexStep;
  const isActive = currentStep === indexStep;

  return (
    <div className="flex items-center gap-3.5">
      {isCompleted ? (
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-successc/20">
          <Check size={14} className="text-successc" />
        </div>
      ) : isActive ? (
        <Loader2 size={20} className="animate-spin text-gold" />
      ) : (
        <div className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30">
          <span className="text-[10px] font-bold text-textsecondary">
            {indexStep}
          </span>
        </div>
      )}
      <p
        className={
          isActive
            ? "text-[13px] font-semibold text-white"
            : isCompleted
            ? "text-[13px] text-white/80"
            : "text-[13px] text-textsecondary"
        }
      >
        {text}
      </p>
    </div>
  );
}
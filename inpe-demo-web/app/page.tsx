// app/page.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { Header } from "@/components/Header";
import { UploadZone } from "@/components/UploadZone";
import { ProcessingState } from "@/components/ProcessingState";
import { MetricsBar } from "@/components/MetricsBar";
import { SimulationPicker } from "@/components/SimulationPicker";
import { GlassCard } from "@/components/ui/GlassCard";
import { TabDatosExtraidos } from "@/components/tabs/TabDatosExtraidos";
import { TabClasificacion } from "@/components/tabs/TabClasificacion";
import { TabJSON } from "@/components/tabs/TabJSON";

import { SIMULATED_FILES } from "@/lib/mockData";
import { procesarExpediente } from "@/lib/api";
import type {
  ExpedienteData,
  PageClassification,
  SimulatedFile,
} from "@/types/expediente";

type Tab = 0 | 1 | 2;

const TABS = [
  { id: 0, label: "🏛️ Datos Extraídos" },
  { id: 1, label: "📋 Clasificación" },
  { id: 2, label: "💻 JSON Completo" },
] as const;

export default function HomePage() {
  // ============ ESTADO ============
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [selectedTab, setSelectedTab] = useState<Tab>(0);

  const [datos, setDatos] = useState<ExpedienteData | null>(null);
  const [clasificaciones, setClasificaciones] = useState<PageClassification[]>(
    []
  );
  const [metrics, setMetrics] = useState({
    paginas: 0,
    tokens: 0,
    tiempo: 0,
  });

  const isFileSelected = fileName !== null;

  // ============ HANDLERS ============
  const handleSelectSimulatedFile = (file: SimulatedFile) => {
    setFileName(file.name);
    setFileSize(file.size);
    setShowPicker(false);
    setShowResults(false);
  };

  const handleRemoveFile = () => {
    setFileName(null);
    setFileSize(null);
    setShowResults(false);
  };

  const handleProcess = async () => {
    if (!fileName) return;

    setIsProcessing(true);
    setShowResults(false);
    setProgress(0);
    setCurrentStep(1);

    try {
      // Animación de progreso paralela (visual)
      const progressInterval = simulateProgress(setProgress);

      // Llamar al "backend" (mock o real)
      const result = await procesarExpediente(null, (step) => {
        setCurrentStep(step);
      });

      clearInterval(progressInterval);
      setProgress(1);

      // Pequeña pausa para mostrar el 100%
      await new Promise((r) => setTimeout(r, 300));

      // Guardar resultados
      setDatos(result.datos);
      setClasificaciones(result.clasificaciones);
      setMetrics({
        paginas: result.paginas,
        tokens: result.tokens,
        tiempo: result.tiempo,
      });

      setShowResults(true);
      setSelectedTab(0);
    } catch (e) {
      console.error("Error en el procesamiento:", e);
    } finally {
      setIsProcessing(false);
    }
  };

  // ============ RENDER ============
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      <div className="flex flex-col gap-4">
        {/* HEADER */}
        <Header />

        {/* UPLOAD ZONE */}
        <UploadZone
          isFileSelected={isFileSelected}
          fileName={fileName}
          fileSize={fileSize}
          isProcessing={isProcessing}
          onOpenPicker={() => setShowPicker(true)}
          onRemoveFile={handleRemoveFile}
          onProcess={handleProcess}
        />

        {/* PROCESSING STATE */}
        <ProcessingState
          visible={isProcessing}
          currentStep={currentStep}
          progress={progress}
        />

        {/* RESULTS PANEL */}
        <AnimatePresence>
          {showResults && datos && !isProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col gap-4"
            >
              {/* Metrics */}
              <MetricsBar
                paginas={metrics.paginas}
                tiempo={metrics.tiempo}
                tokens={metrics.tokens}
                confianza={datos.confianza_global}
              />

              {/* Tabs Header */}
              <GlassCard className="p-1">
                <div className="grid grid-cols-3 gap-1">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedTab(tab.id as Tab)}
                      className={`rounded-lg px-2 py-2.5 text-[12px] font-medium transition ${
                        selectedTab === tab.id
                          ? "bg-navy font-bold text-white"
                          : "text-textsecondary hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </GlassCard>

              {/* Tab Content */}
              <GlassCard className="p-4">
                {selectedTab === 0 && <TabDatosExtraidos data={datos} />}
                {selectedTab === 1 && (
                  <TabClasificacion pages={clasificaciones} />
                )}
                {selectedTab === 2 && <TabJSON data={datos} />}
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* FOOTER discreto */}
        <div className="pt-4 text-center">
          <p className="text-[10px] text-textsecondary">
            POC INPE Perú — Powered by{" "}
            <span className="font-semibold text-gold">Cerebras Inference</span>{" "}
            + <span className="font-semibold text-gold">Next.js 14</span>
          </p>
        </div>
      </div>

      {/* MODAL: File Picker */}
      <SimulationPicker
        visible={showPicker}
        files={SIMULATED_FILES}
        onSelect={handleSelectSimulatedFile}
        onClose={() => setShowPicker(false)}
      />
    </main>
  );
}

// ============ UTIL: animación de progreso ============
function simulateProgress(setProgress: (n: number) => void) {
  let current = 0;
  return setInterval(() => {
    current += 0.03;
    if (current >= 0.95) {
      current = 0.95; // se queda en 95% hasta que el "backend" responda
    }
    setProgress(current);
  }, 80);
}
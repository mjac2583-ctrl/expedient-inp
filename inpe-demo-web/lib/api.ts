// lib/api.ts
import type { ProcessingResult } from "@/types/expediente";
import { MOCK_EXPEDIENTE, MOCK_CLASIFICACIONES } from "./mockData";

// URL del backend FastAPI. Cuando arme el backend en el Mensaje 6,
// apunta a esto. Si no tienes backend aún, usa MODO_MOCK = true.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const MODO_MOCK = true; // ⚠️ cambia a false cuando tengas backend FastAPI corriendo

/**
 * Procesa un PDF de expediente.
 * Si MODO_MOCK = true, simula el procesamiento con setTimeout y devuelve mock data.
 * Si MODO_MOCK = false, llama al backend real (FastAPI + Cerebras).
 */
export async function procesarExpediente(
  file: File | null,
  onProgress?: (step: number) => void
): Promise<ProcessingResult> {
  // ====== MODO MOCK (sin backend) ======
  if (MODO_MOCK || !file) {
    return simulateProcessing(onProgress);
  }

  // ====== MODO REAL (con FastAPI + Cerebras) ======
  try {
    onProgress?.(1);
    const formData = new FormData();
    formData.append("file", file);

    onProgress?.(2);
    const response = await fetch(`${API_URL}/procesar`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Error del backend: ${response.status}`);
    }

    onProgress?.(3);
    const result = await response.json();
    onProgress?.(4);

    return {
      datos: result.datos,
      paginas: result.paginas,
      tokens: result.tokens,
      tiempo: result.tiempo,
      clasificaciones: result.clasificaciones || MOCK_CLASIFICACIONES,
    };
  } catch (e) {
    console.error("Error procesando:", e);
    // En caso de error, devolver mock para no romper la UI de demo
    return simulateProcessing(onProgress);
  }
}

/**
 * Simulación de procesamiento con 3 pasos animados.
 */
async function simulateProcessing(
  onProgress?: (step: number) => void
): Promise<ProcessingResult> {
  // Paso 1: Leyendo PDF
  onProgress?.(1);
  await sleep(1200);

  // Paso 2: Clasificando hojas
  onProgress?.(2);
  await sleep(1400);

  // Paso 3: Extrayendo datos
  onProgress?.(3);
  await sleep(1600);

  // Paso 4: Done
  onProgress?.(4);
  await sleep(300);

  return {
    datos: MOCK_EXPEDIENTE,
    paginas: 12,
    tokens: 1854,
    tiempo: 4.2,
    clasificaciones: MOCK_CLASIFICACIONES,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
// lib/colors.ts

// Centralizar los colores en TypeScript (también están en tailwind.config.ts)
export const COLORS = {
  navyBlue: "#1E3A8A",
  navyLight: "#3B82F6",
  goldAccent: "#F59E0B",
  darkBg: "#0F172A",
  cardGlass: "rgba(255, 255, 255, 0.05)",
  cardGlassHover: "rgba(255, 255, 255, 0.10)",
  cardGlassBorder: "rgba(255, 255, 255, 0.12)",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",
} as const;

// Colores para cada tipo de hoja (para los badges de clasificación)
export const PAGE_COLORS: Record<string, string> = {
  CARATULA: "#3B82F6",
  SENTENCIA: "#8B5CF6",
  DATOS_IMPUTADO: "#EC4899",
  RESOLUCION_CONSENTIDA: "#14B8A6",
  HOJA_RESUMEN_CONTROL: "#F59E0B",
  CONSTANCIA_PENAL: "#10B981",
  OTRO: "#64748B",
};
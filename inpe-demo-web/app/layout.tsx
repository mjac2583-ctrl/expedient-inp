import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Demo Extracción INPE | POC con IA",
  description:
    "Sistema de Extracción Inteligente de Expedientes Judiciales del INPE - Perú. Powered by Cerebras GPT-OSS 120B.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="gradient-bg">{children}</body>
    </html>
  );
}
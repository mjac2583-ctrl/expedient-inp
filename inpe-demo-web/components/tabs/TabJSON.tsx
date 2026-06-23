// components/tabs/TabJSON.tsx
"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { CopyIcon } from "../icons/CopyIcon";
import { DownloadIcon } from "../icons/DownloadIcon";
import type { ExpedienteData } from "@/types/expediente";

interface Props {
  data: ExpedienteData;
}

export function TabJSON({ data }: Props) {
  const [copied, setCopied] = useState(false);

  const jsonString = useMemo(() => JSON.stringify(data, null, 2), [data]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expediente_${data.numero_expediente.replace(/\//g, "-")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-3"
    >
      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/10 transition hover:bg-white/20"
        >
          {copied ? (
            <>
              <Check size={16} className="text-successc" />
              <span className="text-[12px] font-semibold text-successc">
                Copiado!
              </span>
            </>
          ) : (
            <>
              <CopyIcon size={16} color="#fff" />
              <span className="text-[12px] font-semibold text-white">
                Copiar JSON
              </span>
            </>
          )}
        </button>

        <button
          onClick={handleDownload}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-white/10 bg-white/10 transition hover:bg-white/20"
        >
          <DownloadIcon size={16} color="#fff" />
          <span className="text-[12px] font-semibold text-white">
            Descargar JSON
          </span>
        </button>
      </div>

      {/* JSON box con syntax highlighting */}
      <div
        className="overflow-x-auto rounded-lg border p-4"
        style={{
          backgroundColor: "#070A13",
          borderColor: "rgba(56, 189, 248, 0.2)",
        }}
      >
        <pre className="text-[12px] leading-relaxed">
          <SyntaxHighlightedJSON jsonString={jsonString} />
        </pre>
      </div>
    </motion.div>
  );
}

/**
 * Colorea el JSON al estilo IDE:
 * - Claves → azul claro
 * - Strings → verde esmeralda
 * - Booleans → rosa
 * - Números → ámbar
 */
function SyntaxHighlightedJSON({ jsonString }: { jsonString: string }) {
  const lines = jsonString.split("\n");

  return (
    <>
      {lines.map((line, idx) => (
        <div key={idx} className="font-mono">
          {colorizeLine(line)}
        </div>
      ))}
    </>
  );
}

function colorizeLine(line: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let key = 0;

  // Detectar indentación
  const indentMatch = line.match(/^(\s*)/);
  const indent = indentMatch ? indentMatch[0] : "";
  let rest = line.slice(indent.length);

  if (indent) parts.push(<span key={key++}>{indent}</span>);

  // Detectar "key": value
  const keyMatch = rest.match(/^"([^"]+)":\s*(.*)$/);
  if (keyMatch) {
    const [, keyName, valuePart] = keyMatch;

    // Clave en azul claro
    parts.push(
      <span key={key++} style={{ color: "#60A5FA", fontWeight: 700 }}>
        {`"${keyName}"`}
      </span>
    );
    parts.push(<span key={key++}>: </span>);

    // Detectar tipo de valor
    parts.push(...colorizeValue(valuePart, key));
  } else {
    parts.push(<span key={key++}>{rest}</span>);
  }

  return parts;
}

function colorizeValue(valueStr: string, startKey: number): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let key = startKey + 100;

  // String
  const stringMatch = valueStr.match(/^"([^"]*)"(.*)$/);
  if (stringMatch) {
    parts.push(
      <span key={key++} style={{ color: "#34D399" }}>
        {`"${stringMatch[1]}"`}
      </span>
    );
    parts.push(<span key={key++}>{stringMatch[2]}</span>);
    return parts;
  }

  // Boolean
  const boolMatch = valueStr.match(/^(true|false)(.*)$/);
  if (boolMatch) {
    parts.push(
      <span key={key++} style={{ color: "#F472B6", fontWeight: 700 }}>
        {boolMatch[1]}
      </span>
    );
    parts.push(<span key={key++}>{boolMatch[2]}</span>);
    return parts;
  }

  // null
  const nullMatch = valueStr.match(/^(null)(.*)$/);
  if (nullMatch) {
    parts.push(
      <span key={key++} style={{ color: "#9CA3AF", fontStyle: "italic" }}>
        {nullMatch[1]}
      </span>
    );
    parts.push(<span key={key++}>{nullMatch[2]}</span>);
    return parts;
  }

  // Número
  const numMatch = valueStr.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (numMatch) {
    parts.push(
      <span key={key++} style={{ color: "#FBBF24" }}>
        {numMatch[1]}
      </span>
    );
    parts.push(<span key={key++}>{numMatch[2]}</span>);
    return parts;
  }

  // Default
  parts.push(<span key={key++}>{valueStr}</span>);
  return parts;
}
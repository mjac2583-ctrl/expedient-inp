// components/tabs/TabClasificacion.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown } from "lucide-react";
import type { PageClassification } from "@/types/expediente";

interface Props {
  pages: PageClassification[];
}

export function TabClasificacion({ pages }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filtro, setFiltro] = useState("Todos");

  const filteredPages = pages.filter((p) => {
    const matchesSearch =
      searchTerm === "" ||
      p.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tipo_hoja.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.elementos_clave.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFiltro = filtro === "Todos" || p.tipo_hoja === filtro;
    return matchesSearch && matchesFiltro;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-3"
    >
      {/* Search bar */}
      <div className="flex items-center gap-2 rounded-md border border-white/10 bg-black/20 px-3 py-2">
        <Search size={16} className="text-textsecondary" />
        <input
          type="text"
          placeholder="Buscar fojas redactadas o filtradas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 bg-transparent text-[12px] text-white placeholder:text-textsecondary focus:outline-none"
        />
        <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] text-white">
          Filtro: {filtro}
        </span>
      </div>

      {/* Título */}
      <h3 className="py-1 text-[14px] font-bold text-white">
        Índice de Fojas Clasificadas por Estructura Judicial
      </h3>

      {/* Lista de páginas */}
      <div className="flex flex-col gap-2">
        {filteredPages.length === 0 ? (
          <p className="py-6 text-center text-sm text-textsecondary">
            No se encontraron fojas con ese criterio.
          </p>
        ) : (
          filteredPages.map((item, idx) => (
            <PageCard key={idx} item={item} />
          ))
        )}
      </div>
    </motion.div>
  );
}

function PageCard({ item }: { item: PageClassification }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      transition={{ duration: 0.25 }}
      onClick={() => setIsExpanded(!isExpanded)}
      className="cursor-pointer rounded-lg border bg-white/[0.025] p-3 transition hover:bg-white/[0.04]"
      style={{
        borderColor: isExpanded ? `${item.color}66` : "rgba(255,255,255,0.08)",
      }}
    >
      <div className="flex items-center justify-between">
        {/* Página tag */}
        <div
          className="rounded border px-2 py-1 text-[11px] font-bold"
          style={{
            color: item.color,
            borderColor: `${item.color}66`,
            backgroundColor: `${item.color}26`,
          }}
        >
          {item.pagina}
        </div>

        <div className="flex items-center gap-2">
          {/* Badge del tipo */}
          <span className="rounded-full border border-slate-500/30 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
            {item.tipo_hoja}
          </span>
          <ChevronDown
            size={16}
            className={`text-textsecondary transition-transform ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-1">
        <p className="text-[10px] font-semibold text-textsecondary">
          Elementos Clave Extraídos:
        </p>
        <p className="text-[12px] font-medium text-white">
          {item.elementos_clave}
        </p>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 border-t border-white/10 pt-3">
              <p className="text-[10px] font-semibold text-gold">
                Descripción Ampliada de la Foja:
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-slate-200">
                {item.descripcion}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
// components/tabs/TabDatosExtraidos.tsx
"use client";

import { motion } from "framer-motion";
import { FieldCard } from "../ui/FieldCard";
import type { ExpedienteData } from "@/types/expediente";

interface Props {
  data: ExpedienteData;
}

export function TabDatosExtraidos({ data }: Props) {
  const nombreCompleto = `${data.imputado_nombres} ${data.imputado_apellido_paterno} ${data.imputado_apellido_materno}`.trim();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-5"
    >
      {/* Grupo 1: Expediente */}
      <FieldGroup title="🏛️ Datos del Expediente Judicial">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <FieldCard
            label="NÚMERO DE EXPEDIENTE"
            value={data.numero_expediente}
          />
          <FieldCard
            label="ORGANO JURISDICCIONAL"
            value={data.nombre_juzgado}
          />
          <FieldCard
            label="ARTÍCULO PENAL"
            value={`Art. ${data.articulo_codigo} - ${data.articulo_descripcion}`}
          />
          <FieldCard
            label="JORNADAS IMPUESTAS"
            value={`${data.jornadas_totales} jornadas de servicio`}
          />
          <FieldCard
            label="TIPO DE INFRACCIÓN"
            value={data.tipo_infraccion}
            badge={
              <Badge
                text={data.tipo_infraccion}
                color={data.tipo_infraccion === "DELITO" ? "#EF4444" : "#F59E0B"}
              />
            }
          />
          <FieldCard
            label="JUEZ EJECUTOR INPE"
            value={data.juez_ejecutor}
          />
          <FieldCard
            label="FECHA RESOLUCIÓN CONSENTIDA"
            value={data.fecha_resolucion_consentida}
          />
          <FieldCard
            label="FECHA RECEPCIÓN INPE"
            value={data.fecha_recepcion_inpe}
          />
        </div>
      </FieldGroup>

      {/* Grupo 2: Imputado */}
      <FieldGroup title="👤 Identificación del Condenado / Imputado">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <FieldCard
            label="NOMBRES COMPLETOS"
            value={nombreCompleto}
            className="md:col-span-2"
          />
          <FieldCard label="DOCUMENTO DNI" value={data.imputado_dni} />
          <FieldCard label="TELÉFONO DE CONTACTO" value={data.imputado_telefono} />
          <FieldCard
            label="DIRECCIÓN DOMICILIARIA"
            value={data.imputado_direccion}
            className="md:col-span-2"
          />
          <FieldCard
            label="HISTORIAL: ¿INGRESÓ A ESTABLECIMIENTO PENAL?"
            value={data.paso_por_penal ? "SÍ" : "NO"}
            badge={
              data.paso_por_penal ? (
                <Badge text="REGISTRO PREVIO" color="#F59E0B" />
              ) : null
            }
            className="md:col-span-2"
          />
        </div>
      </FieldGroup>

      {/* Grupo 3: Denuncia */}
      <FieldGroup title="🗣️ Información Adicional de la Denuncia">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <FieldCard
            label="DENUNCIANTE / AGRAVIADO"
            value={data.denunciante}
          />
          <FieldCard
            label="VÍNCULO CON LA PARTE AGRAVIADA"
            value={data.vinculo_con_denunciante}
          />
        </div>
      </FieldGroup>
    </motion.div>
  );
}

function FieldGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="mb-1 text-[13px] font-bold text-gold">{title}</h3>
      {children}
    </div>
  );
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span
      className="rounded border px-1.5 py-0.5 text-[9px] font-bold"
      style={{
        color,
        borderColor: color,
        backgroundColor: `${color}33`,
      }}
    >
      {text}
    </span>
  );
}
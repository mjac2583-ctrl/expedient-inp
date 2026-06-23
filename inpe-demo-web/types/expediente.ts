// types/expediente.ts

export interface ExpedienteData {
  numero_expediente: string;
  nombre_juzgado: string;
  imputado_nombres: string;
  imputado_apellido_paterno: string;
  imputado_apellido_materno: string;
  imputado_dni: string;
  imputado_telefono: string;
  imputado_direccion: string;
  denunciante: string;
  vinculo_con_denunciante: string;
  articulo_codigo: string;
  articulo_descripcion: string;
  tipo_infraccion: "DELITO" | "FALTA";
  jornadas_totales: number;
  juez_ejecutor: string;
  paso_por_penal: boolean;
  fecha_recepcion_inpe: string;
  fecha_resolucion_consentida: string;
  confianza_global: number;
}

export interface PageClassification {
  pagina: string;
  tipo_hoja:
    | "CARATULA"
    | "SENTENCIA"
    | "DATOS_IMPUTADO"
    | "RESOLUCION_CONSENTIDA"
    | "HOJA_RESUMEN_CONTROL"
    | "CONSTANCIA_PENAL"
    | "OTRO";
  descripcion: string;
  elementos_clave: string;
  color: string;
}

export interface SimulatedFile {
  name: string;
  size: string;
  description: string;
}

export interface ProcessingResult {
  datos: ExpedienteData;
  paginas: number;
  tokens: number;
  tiempo: number;
  clasificaciones: PageClassification[];
}
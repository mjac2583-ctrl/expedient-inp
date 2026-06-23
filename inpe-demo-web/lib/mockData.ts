// lib/mockData.ts
import type { ExpedienteData, PageClassification, SimulatedFile } from "@/types/expediente";

export const MOCK_EXPEDIENTE: ExpedienteData = {
  numero_expediente: "2024-00123-0-1801-JR-PE-15",
  nombre_juzgado: "JUZGADO DE PAZ LETRADO DE LIMA NORTE",
  imputado_nombres: "JUAN CARLOS",
  imputado_apellido_paterno: "PEREZ",
  imputado_apellido_materno: "GARCIA",
  imputado_dni: "45678912",
  imputado_telefono: "987654321",
  imputado_direccion: "Av. Túpac Amaru 1234, Independencia",
  denunciante: "MARIA LUCIA TORRES SANCHEZ",
  vinculo_con_denunciante: "Ex pareja sentimental",
  articulo_codigo: "122",
  articulo_descripcion: "Lesiones Leves",
  tipo_infraccion: "DELITO",
  jornadas_totales: 80,
  juez_ejecutor: "Dr. ROBERTO MENDOZA ALVA",
  paso_por_penal: true,
  fecha_recepcion_inpe: "2024-03-15",
  fecha_resolucion_consentida: "2024-02-28",
  confianza_global: 0.94,
};

export const MOCK_CLASIFICACIONES: PageClassification[] = [
  {
    pagina: "Pág. 1",
    tipo_hoja: "CARATULA",
    descripcion: "Carátula del expediente judicial penal",
    elementos_clave: "Nro Expediente, Juzgado de Origen, Materia, Fecha de Inicio",
    color: "#3B82F6",
  },
  {
    pagina: "Págs. 2-4",
    tipo_hoja: "SENTENCIA",
    descripcion: "Sentencia condenatoria de primera instancia por lesiones leves",
    elementos_clave: "Fallo judicial, Imposición pena (80 jornadas), Monto reparación civil",
    color: "#8B5CF6",
  },
  {
    pagina: "Pág. 5",
    tipo_hoja: "DATOS_IMPUTADO",
    descripcion: "Ficha técnica de datos generales e identificación del sentenciado",
    elementos_clave: "DNI (45678912), Dirección (Independencia), Teléfono (987654321)",
    color: "#EC4899",
  },
  {
    pagina: "Págs. 6-7",
    tipo_hoja: "RESOLUCION_CONSENTIDA",
    descripcion: "Resolución de consentimiento y fin de apelación de sentencia",
    elementos_clave: "Firma de Juez ejecutor, Notificaciones concluidas, Declaratoria de Consentida",
    color: "#14B8A6",
  },
  {
    pagina: "Pág. 8",
    tipo_hoja: "HOJA_RESUMEN_CONTROL",
    descripcion: "Hoja de inicio de ejecución de jornadas de servicio INPE",
    elementos_clave: "Juez ejecutor (Roberto Mendoza), Total 80 jornadas, Penal INPE receptor",
    color: "#F59E0B",
  },
  {
    pagina: "Págs. 9-10",
    tipo_hoja: "CONSTANCIA_PENAL",
    descripcion: "Reporte de reclusión de antecedentes judiciales e ingresos al penal",
    elementos_clave: "Sección Penales Históricos, Registro de paso por penal (SÍ), Libre",
    color: "#10B981",
  },
  {
    pagina: "Págs. 11-12",
    tipo_hoja: "OTRO",
    descripcion: "Anexos y notificaciones de juzgado",
    elementos_clave: "Cédulas de notificación, Firmas de cargo, Certificaciones locales",
    color: "#64748B",
  },
];

export const SIMULATED_FILES: SimulatedFile[] = [
  {
    name: "expediente_lesiones_leves_inpe.pdf",
    size: "3.2 MB",
    description: "Contiene auto de prisión, datos de DNI, sentencia y resolución consentida.",
  },
  {
    name: "fojas_hurto_agravado_lima_norte.pdf",
    size: "4.5 MB",
    description: "Expediente del Poder Judicial con 15 fojas foliadas de control e identificación penal.",
  },
  {
    name: "constancia_resolucion_consentida_v2.pdf",
    size: "1.9 MB",
    description: "Fojas finales de sentencia judicial ejecutoriada con sellos procesales INPE.",
  },
];
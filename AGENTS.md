# AGENTS.md — Manual Completo del Agente (GitHub Copilot / VS Code)

> **Última actualización:** 2026-06-23 | **Para:** GitHub Copilot / VS Code Agent | **Stack:** Next.js 14 + FastAPI + Supabase

---

## 📋 Contenidos

1. [Quick Start](#quick-start)
2. [Estructura del Proyecto](#estructura-del-proyecto)
3. [Tipos de Datos Principales](#tipos-de-datos-principales)
4. [Flujo de Extracción](#flujo-de-extracción)
5. [Módulos Implementados](#módulos-implementados)
6. [Módulos Pendientes](#módulos-pendientes)
7. [Patrones de Codificación](#patrones-de-codificación)
8. [Decisiones Arquitectónicas](#decisiones-arquitectónicas)
9. [Seguridad y Auditoría](#seguridad-y-auditoría)
10. [Testing Local](#testing-local)

---

## Quick Start

### Frontend
```bash
cd inpe-demo-web
npm install
npm run dev  # http://localhost:3000
```

### Backend
```bash
cd inpe-mvp-backend
python -m venv venv
source venv/bin/activate  # o: venv\Scripts\activate en Windows
pip install -r requirements.txt
cp .env.example .env
python -m uvicorn core.main:app --reload --port 8000
# Docs: http://localhost:8000/docs
```

### Docker Compose (Full local stack)
```bash
docker compose up -d  # Supabase, Postgres, Storage
# Supabase UI: http://localhost:54321
```

---

## Estructura del Proyecto

```
EXPEDIENTES/
├── inpe-demo-web/              # Frontend Next.js 14 (React 18 + TS)
│   ├── app/
│   │   ├── layout.tsx          # Layout principal con header
│   │   ├── page.tsx            # Página principal: bandeja
│   │   └── globals.css
│   ├── components/
│   │   ├── Header.tsx          # Navbar
│   │   ├── UploadZone.tsx      # Zona de carga de PDF
│   │   ├── MetricsBar.tsx      # Stats en tiempo real
│   │   ├── ProcessingState.tsx # Indicador de progreso SSE
│   │   ├── tabs/
│   │   │   ├── TabDatosExtraidos.tsx
│   │   │   ├── TabClasificacion.tsx
│   │   │   └── TabJSON.tsx
│   │   └── ui/                 # shadcn/ui components
│   ├── lib/
│   │   ├── api.ts              # Cliente REST + SSE
│   │   ├── mockData.ts         # Datos mock para desarrollo
│   │   └── colors.ts           # Paleta Tailwind
│   ├── types/
│   │   └── expediente.ts       # Tipos TypeScript principales
│   ├── package.json
│   └── tsconfig.json
│
├── inpe-mvp-backend/           # Backend FastAPI + Python
│   ├── core/
│   │   ├── main.py             # Aplicación FastAPI
│   │   └── config.py           # Configuración centralizada
│   ├── models/
│   │   └── schemas.py          # Pydantic schemas
│   ├── services/
│   │   ├── llm/
│   │   │   └── base.py         # Cliente genérico LLM
│   │   ├── document_service.py # Procesar PDFs
│   │   └── extraction_service.py
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── infra/
│   ├── docker-compose.yml
│   └── supabase/
│       ├── migrations/
│       └── seed/
│
├── docs/                       # Documentación
│   ├── 01-vision-y-alcance.md
│   ├── 02-arquitectura-solucion.md
│   ├── 03-modelo-datos.md
│   ├── 04-reglas-extraccion.md
│   └── 05-flujos-estados.md
│
├── .github/
│   ├── copilot-instructions.md     # ← Reglas globales para Copilot
│   ├── instructions/
│   │   ├── python.instructions.md
│   │   ├── frontend.instructions.md
│   │   └── sql.instructions.md
│   └── prompts/
│       ├── endpoint-fastapi.prompt.md
│       ├── component-react.prompt.md
│       └── migration-sql.prompt.md
│
├── security/                   # Seguridad
│   └── 01-seguridad-aplicacion.md
│
├── ops/                        # Operaciones
│   ├── 01-plan-despliegue-local.md
│   └── 02-plan-trabajo.md
│
├── CLAUDE.md                   # Guía para Cursor
├── AGENTS.md                   # Este archivo
└── .env.example
```

---

## Tipos de Datos Principales

### Expediente (Core)

```typescript
// types/expediente.ts
interface Expediente {
  id: string;
  numero: string;
  juzgado: string;
  estado: ExpedienteState;
  imputado: {
    nombre: string;
    apellido: string;
    documento: string;
  };
  datos: {
    tipificacion: string;
    clasificacion: 'DELITO' | 'FALTA';
    jornadas: number;
    fecha_recepcion: string;
    fecha_resolucion: string;
  };
  extraction?: ExtractionData;
  audit_trail?: AuditLog[];
}

type ExpedienteState = 
  | 'RECIBIDO'
  | 'EN_PROCESAMIENTO'
  | 'EXTRACCION_COMPLETADA'
  | 'EN_REVISION'
  | 'VALIDADO'
  | 'OBSERVADO'
  | 'EN_CUMPLIMIENTO'
  | 'CUMPLIDO'
  | 'CERRADO';

interface ExtractionData {
  fields: ExtractedField[];
  confidence: number;
  model_used: string;
  timestamp: string;
}

interface ExtractedField {
  name: string;
  value: string;
  confidence: number;  // 0-1
  source_page: number;
  evidence_text: string;
  status: 'PROPOSED' | 'VALIDATED' | 'REJECTED';
}

interface AuditLog {
  id: string;
  user: string;
  action: string;
  field: string;
  old_value: string;
  new_value: string;
  reason: string;
  timestamp: string;
}
```

---

## Flujo de Extracción

### Happy Path

```
1. Usuario carga PDF
   ↓
2. Frontend envía a /api/upload (multipart/form-data)
   ↓
3. Backend:
   - Guarda PDF en Storage
   - Crea expediente con estado RECIBIDO
   - Inicia procesamiento (SSE)
   ↓
4. Backend procesa:
   a) OCR con Tesseract (por página)
   b) Extracción con LLM (JSON Schema)
   c) Validación Pydantic
   d) Guarda en tabla staging
   ↓
5. Frontend consume SSE:
   - Recibe progreso
   - Muestra fields extraídos
   ↓
6. Usuario revisa y valida
   ↓
7. Backend guarda en tabla final + auditoría
   ↓
8. Estado → VALIDADO
```

### Emisión de Eventos SSE

```typescript
// Backend emite: event: processing, data: {...}
{
  expediente_id: "uuid",
  step: "OCR_PAGE_1",
  progress: 25,
  message: "OCR página 1 completada",
  timestamp: "2026-06-23T10:30:00Z"
}

// Cliente consume:
const eventSource = new EventSource(`/api/expedientes/${id}/stream`);
eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  setProgress(data.progress);
};
```

---

## Módulos Implementados

### ✅ Frontend

- Componente `UploadZone` para carga de PDF
- Componente `ProcessingState` que consume SSE
- Tabs para Datos Extraídos, Clasificación, JSON raw
- Header con info de expediente
- Mock data para desarrollo (sin backend)

**Archivos:** `inpe-demo-web/components/`, `inpe-demo-web/lib/`

### ✅ Backend Base

- FastAPI app con CORS
- Endpoint `/api/upload` (placeholder)
- Endpoint `/api/expedientes/{id}/stream` (SSE placeholder)
- Pydantic schemas en `models/schemas.py`
- Config centralizada en `core/config.py`

**Archivos:** `inpe-mvp-backend/core/main.py`

### ✅ Mock Data

- Data mock en `lib/mockData.ts`
- Simulación de progreso y campos extraídos

---

## Módulos Pendientes

### 🔴 OCR con Tesseract

**Qué falta:**
- Servicio que use pytesseract
- Procesamiento por página de PDF
- Retorno de texto + metadata

**Dónde:** `inpe-mvp-backend/services/document_service.py`

**Prompt recomendado:**
```
Implementa DocumentService con método process_pdf():
- Usa pytesseract para OCR
- Por página, retorna texto + coords/bloques
- Emite progreso por SSE
```

### 🔴 LLM con Ollama / Cerebras

**Qué falta:**
- Cliente genérico para múltiples LLMs
- Llamada con JSON Schema/structured output
- Validación Pydantic de respuesta
- Reintento en caso de error

**Dónde:** `inpe-mvp-backend/services/llm/`

**Prompt recomendado:**
```
Implementa LLMService con método extract_fields():
- Usa Ollama (local) o Cerebras (API)
- JSON Schema estricto basado en schemas.py
- Si falla validación, guarda error + permite reintento
```

### 🔴 Persistencia Supabase

**Qué falta:**
- Conexión a Supabase
- Migrations SQL (tablas, RLS, índices)
- Repos CRUD para expedientes, extracciones, auditoría
- Funciones append-only para auditoría

**Dónde:** `inpe-mvp-backend/repositories/`, `infra/supabase/migrations/`

**Prompt recomendado:**
```
Crea migration 0001_init.sql:
- Tabla expedientes (con estado)
- Tabla imputados
- Tabla extracciones_staging
- Tabla extracciones (final)
- Tabla auditoria (append-only)
- RLS conceptual por rol
```

### 🔴 Validación Humana UI

**Qué falta:**
- Componente de revisión (field por field)
- Editor inline para correcciones
- Botón confirmar validación
- Mostrar evidencia (página, texto soporte)

**Dónde:** `inpe-demo-web/components/extraction/`

### 🔴 Gestión de Estados

**Qué falta:**
- Transiciones seguras entre estados
- Auditoría de cambios de estado
- Restricciones por rol

**Dónde:** `inpe-mvp-backend/services/`

---

## Patrones de Codificación

### Python + FastAPI

```python
# ✓ Correcto: type hints, sin PII en logs
async def process_expediente(
    expediente_id: str,
    user_id: str
) -> ExtractionResult:
    logger.info(f"Processing expediente {expediente_id}")
    try:
        result = await service.extract(expediente_id)
        return result
    except ValidationError as e:
        logger.error(f"Validation failed: {str(e)}")
        raise HTTPException(status_code=400, detail="Invalid data")
```

### TypeScript + React

```typescript
// ✓ Correcto: interface, use client, hooks
'use client';

interface Props {
  expediente_id: string;
  onValidate?: (data: ValidationData) => void;
}

export const ValidationPanel: React.FC<Props> = ({ expediente_id, onValidate }) => {
  const [fields, setFields] = useState<ExtractedField[]>([]);
  
  useEffect(() => {
    // Fetch y actualizar
  }, [expediente_id]);
  
  return <div>{/* JSX */}</div>;
};
```

### SQL (Supabase)

```sql
-- ✓ Correcto: RLS, comentarios, versionado
CREATE TABLE extracciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID REFERENCES expedientes(id),
  campo VARCHAR(100) NOT NULL,
  valor_validado TEXT NOT NULL,
  usuario_validador UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(expediente_id, campo, created_at)
);

ALTER TABLE extracciones ENABLE ROW LEVEL SECURITY;
```

---

## Decisiones Arquitectónicas

| Decisión | Opción | Razón |
|---|---|---|
| Extracción | OCR + LLM JSON Schema | Expedientes variables; regex no escala |
| Seguridad | Supabase Auth + MFA + RLS | Control granular por usuario/rol |
| Streaming | SSE | Progreso real sin WebSocket |
| Base de datos | Postgres + RLS | ACID, auditable, secure by default |
| Despliegue | Docker Compose | Reproducible, sin dependencias externas |
| Auditoría | Tabla append-only | Evidencia inmutable de cambios |

---

## Seguridad y Auditoría

### Líneas de Defensa

1. **Autenticación**: Supabase Auth + JWT
2. **Autorización**: RLS en Postgres
3. **Encriptación**: En tránsito (HTTPS) y en reposo (Supabase)
4. **Auditoría**: Tabla append-only con triggers
5. **Secretos**: `.env.local` (nunca en repo)
6. **Validación**: Pydantic (backend) + TypeScript (frontend)

### Tabla Auditoría

```sql
CREATE TABLE auditoria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES auth.users(id),
  accion VARCHAR(100),            -- CREATE, UPDATE, DELETE, VALIDATE
  entidad VARCHAR(100),           -- expedientes, extracciones
  entidad_id UUID,
  valor_anterior JSONB,
  valor_nuevo JSONB,
  motivo TEXT,                    -- Por qué cambió
  timestamp TIMESTAMP DEFAULT NOW(),
  ip_address INET
);

-- Política: NUNCA UPDATE o DELETE, solo INSERT y SELECT
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_insert" ON auditoria FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "audit_select" ON auditoria FOR SELECT
  USING (true);
```

---

## Testing Local

### Endpoints Base

```bash
# Upload
curl -X POST http://localhost:8000/api/expedientes/upload \
  -F "file=@test.pdf"

# Stream (SSE)
curl http://localhost:8000/api/expedientes/{id}/stream

# Docs
open http://localhost:8000/docs
```

### Frontend

```bash
# Con mock (default)
npm run dev
# → http://localhost:3000 (usa mock data)

# Con backend real
# Cambiar MODO_MOCK en lib/api.ts
npm run dev
```

### Docker Compose

```bash
# Ver logs
docker compose logs -f supabase

# Shell Postgres
docker compose exec postgres psql -U postgres -d postgres

# Reiniciar
docker compose down && docker compose up -d
```

---

## Recursos

- **Docs locales**: Ver `/docs/` (Markdown)
- **Instrucciones por tech**: `.github/instructions/*.instructions.md`
- **Prompts reutilizables**: `.github/prompts/*.prompt.md`
- **Copilot rules globales**: `.github/copilot-instructions.md`
- **GitHub repo**: https://github.com/mjac2583-ctrl/expedient-inp.git

---

**Última revisión**: 2026-06-23  
**Mantenido por**: Copilot + Claude  
**Licencia**: Privada (INPE)

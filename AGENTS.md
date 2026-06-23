# AGENTS.md — Guía para Agentes de IA

> **Última actualización:** 2026-06-23 | Idioma: Español | Stack: Next.js 14 + FastAPI

## 🚀 Quick Start para AI Agents

### Inicio rápido
```bash
# 1. Frontend (desarrollo)
cd inpe-demo-web && npm install && npm run dev
# → http://localhost:3000 (UI en modo mock por defecto)

# 2. Backend (si necesitas modo real, no mock)
cd inpe-mvp-backend
python -m venv venv && venv\Scripts\activate  # Windows
pip install -r requirements.txt
cp .env.example .env  # Configura LLM_PROVIDER y credenciales
python -m uvicorn core.main:app --reload --port 8000
```

### Antes de tocar código
- ✅ Lee la sección **"Estructura de Directorios"** abajo
- ✅ Lee **"Tipos de Datos Principales"** (ExpedienteData es el corazón)
- ✅ Para backend: Consulta **"❌ Backend Faltante"** (qué implementar primero)

### Task rápidas
| Tarea | Archivo | Pasos |
|-------|---------|-------|
| Agregar campo a expediente | [types/expediente.ts](inpe-demo-web/types/expediente.ts) | 1. Actualizar interfaz 2. Actualizar schema Pydantic 3. Actualizar mock data |
| Cambiar LLM provider | `.env` | Editar `LLM_PROVIDER=` (Cerebras/Ollama/OpenRouter/Azure) |
| Crear endpoint backend | `core/main.py` | Crear FastAPI app + CORS middleware (ver sección Backend) |
| Debug frontend | `lib/api.ts` | Cambiar `MODO_MOCK=true/false` para modo mock vs real |

---

## Visión General del Proyecto

**Proyecto:** Sistema de Extracción Inteligente de Expedientes Judiciales del INPE (Perú)

Este proyecto incluye un **frontend interactivo** (Next.js) y un **backend de procesamiento** (FastAPI) para extraer información estructurada de PDFs de expedientes judiciales peruanos usando modelos LLM.

**Componentes principales:**
- `inpe-demo-web/` — Frontend Next.js con UI de glass morphism
- `inpe-mvp-backend/` — Backend FastAPI con soporte multi-LLM
- `BD/` — Scripts de prueba para Cerebras, Supabase, Gemini

---

## Stack Tecnológico

### Frontend (`inpe-demo-web/`)
- **Framework:** Next.js 14 + TypeScript
- **Estilos:** Tailwind CSS + PostCSS
- **Animaciones:** Framer Motion
- **UI Components:** Custom componentes + Lucide React iconos
- **Node:** Usa `npm` (ver `package.json`)

**Comandos:**
```bash
cd inpe-demo-web
npm install
npm run dev      # Servidor local en http://localhost:3000
npm run build    # Producción
npm run lint
```

### Backend (`inpe-mvp-backend/`)
- **Framework:** FastAPI + Uvicorn
- **Validación:** Pydantic v2
- **PDF Processing:** PyMuPDF (fitz), Tesseract OCR
- **LLMs:** Soporte para múltiples proveedores (ver abajo)
- **Python:** 3.13+ (usa venv/venb)

**Comandos:**
```bash
cd inpe-mvp-backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
pip install -r requirements.txt
python -m uvicorn core.main:app --reload --port 8000
```

---

## Configuración de Proveedores LLM

El backend soporta múltiples proveedores LLM. Configura mediante **variables de entorno** (crear `.env` en `inpe-mvp-backend/`):

### Cerebras (Por defecto - Recomendado)
```env
LLM_PROVIDER=cerebras
CEREBRAS_API_KEY=csk-xxx...
CEREBRAS_MODEL=gpt-oss-120b
```

### Ollama (Local)
```env
LLM_PROVIDER=ollama
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=qwen2.5:32b
```

### OpenRouter
```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=sk-or-xxx...
OPENROUTER_MODEL=meta-llama/llama-3.3-70b-instruct:free
```

### Azure OpenAI
```env
LLM_PROVIDER=azure_openai
AZURE_OPENAI_ENDPOINT=https://xxx.openai.azure.com/
AZURE_OPENAI_KEY=xxx...
AZURE_OPENAI_DEPLOYMENT=gpt-4o
```

### OCR y Configuración General
```env
TESSERACT_CMD=/usr/bin/tesseract    # Ruta a Tesseract (Linux/Mac)
TESSERACT_CMD=C:\\Program Files\\Tesseract-OCR\\tesseract.exe  # Windows
TESSERACT_LANG=spa                  # Idioma: español
OCR_DPI=300
APP_PORT=8000
APP_DEBUG=false
LOG_LEVEL=INFO
FRONTEND_URL=http://localhost:3000
MAX_PDF_SIZE_MB=50
```

**Validación:** El backend llama a `validate_settings()` al inicio (`core/config.py`). Si falta config para el provider seleccionado, levantará error.

---

## Estructura de Directorios

```
c:\EXPEDIENTES/
├── inpe-demo-web/              # Frontend Next.js
│   ├── app/                    # App dir (Next.js 14)
│   │   ├── page.tsx            # Página principal
│   │   ├── layout.tsx          # Layout global
│   │   └── globals.css         # Estilos globales
│   ├── components/             # Componentes React
│   │   ├── Header.tsx
│   │   ├── UploadZone.tsx      # Zona de carga de PDFs
│   │   ├── ProcessingState.tsx # Progreso de procesamiento
│   │   ├── tabs/               # Tabs de resultados
│   │   ├── icons/              # SVG personalizados
│   │   └── ui/                 # UI reusable (GlassCard, FieldCard)
│   ├── lib/                    # Utilidades
│   │   ├── api.ts              # Cliente API + simulación
│   │   ├── colors.ts           # Palette de colores
│   │   └── mockData.ts         # Datos simulados
│   ├── types/                  # TypeScript interfaces
│   │   └── expediente.ts       # Tipos de expediente
│   └── package.json
│
├── inpe-mvp-backend/           # Backend FastAPI
│   ├── core/
│   │   ├── config.py           # Configuración centralizada
│   │   └── main.py             # App FastAPI
│   ├── models/
│   │   └── schemas.py          # Schemas Pydantic
│   ├── services/
│   │   ├── llm/
│   │   │   └── base.py         # Interfaz LLM
│   │   ├── pdf_processor.py    # Procesa PDFs
│   │   └── ocr.py              # OCR con Tesseract
│   ├── routes/
│   │   └── procesar.py         # Endpoint /procesar
│   └── requirements.txt
│
├── BD/                         # Tests de conexión
│   ├── test_gemini.py
│   ├── test_supabase.py
│   └── test_supabase_dos.py
│
└── AGENTS.md                   # Este archivo
```

---

## Tipos de Datos Principales

Ver [types/expediente.ts](inpe-demo-web/types/expediente.ts) para definiciones completas.

### ExpedienteData
Contiene los datos extraídos del expediente:
```typescript
interface ExpedienteData {
  // Identificación
  numero_expediente: string | null
  juzgado: string | null
  
  // Imputado
  imputado_nombre: string | null
  imputado_apellido_paterno: string | null
  imputado_apellido_materno: string | null
  imputado_dni: string | null
  
  // Delito
  articulo_codigo: string | null
  articulo_descripcion: string | null
  tipo_infraccion: "DELITO" | "FALTA" | null
  
  // Sentencia
  condena: string | null
  jornadas_totales: number | null
  
  // Fechas
  fecha_recepcion_inpe: string | null      // YYYY-MM-DD
  fecha_resolucion_consentida: string | null
  
  // Confianza
  confianza_global: number                 // 0-1
  
  // Origen
  paginas_origen: Record<string, number>  // página -> número de página
}
```

### PageClassification
Tipo de cada página clasificada:
```typescript
interface PageClassification {
  pagina: string
  tipo_hoja: 
    | "CARATULA"
    | "SENTENCIA"
    | "DATOS_IMPUTADO"
    | "RESOLUCION_CONSENTIDA"
    | "HOJA_RESUMEN_CONTROL"
    | "CONSTANCIA_PENAL"
    | "OTRO"
  descripcion: string
  elementos_clave: string
  color: string  // Hex color para UI
}
```

---

## Frontend: Modo Mock vs Backend Real

**Modo actual:** Mock (`lib/api.ts` tiene `MODO_MOCK = true`)

### Modo Mock
- Simula procesamiento con `setTimeout`
- Retorna datos hardcoded de `mockData.ts`
- **Útil para:** Desarrollo frontend sin backend

### Modo Backend Real
1. Cambiar en `lib/api.ts`:
   ```typescript
   const MODO_MOCK = false;
   const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
   ```
2. Asegúrate que backend esté corriendo en http://localhost:8000
3. Endpoint esperado: `POST /api/procesar` (recibe FormData con PDF)

---

## Convenciones del Proyecto

### Nombres
- **TypeScript:** Componentes y tipos en `PascalCase`
- **Python:** Funciones/variables en `snake_case`
- **Expediente:** Contexto peruano (INPE = Instituto Nacional Penitenciario)

### Estilos & UI
- **Frontend:** Tailwind CSS + componentes custom con glass morphism
- **Colores:** Centralizados en `lib/colors.ts` (COLORS object + PAGE_COLORS para hojas)
- **Animaciones:** Framer Motion para transiciones

### Código Python
- Usa Pydantic v2 (`from pydantic import BaseModel`)
- Configuración centralizada en `core/config.py`
- Logging con `loguru`

### Validación
- **Env variables:** `validate_settings()` en backend (llama al inicio)
- **PDFs:** Máximo 50MB (configurable)

---

## Flujo de Procesamiento

1. **Frontend (inpe-demo-web)**
   - Usuario carga PDF
   - Llamada a `procesarExpediente()` en `lib/api.ts`
   - Modo mock: Simula 4 pasos, retorna datos mock
   - Modo real: POST FormData a `http://localhost:8000/api/procesar`

2. **Backend (inpe-mvp-backend)**
   - Recibe PDF
   - Extrae texto con PyMuPDF (si digital) o Tesseract (si escaneado)
   - Llama al LLM con prompt estructurado
   - Retorna JSON con `ExpedienteData` y clasificaciones

3. **Frontend muestra resultados**
   - Tabs: Datos Extraídos, Clasificación, JSON
   - Métricas: Páginas, tokens, tiempo

---

## 🔴 Estado Actual: Backend Skeleton — Qué Falta

**Frontend:** ✅ Completo y funcional con modo mock
**Backend:** ❌ Estructura base lista, pero implementación incompleta

### ✅ Backend Implementado
- `core/config.py` — Configuración centralizada con validación Pydantic
- `models/schemas.py` — Schemas de datos (ExpedienteExtraido, PaginaInfo, StatsProcessing)
- `.env` — Variables de entorno para proveedores LLM

### ❌ Backend Faltante (Crítico para Agentes)
- `core/main.py` — **NO EXISTE** — Necesita FastAPI app + CORS middleware
- `routes/procesar.py` o equivalente — **NO EXISTE** — Endpoint `POST /procesar`
- `services/llm/base.py` — **VACÍO** — Necesita implementaciones de Cerebras, Ollama, OpenRouter, Azure
- `services/pdf_processor.py` — **NO EXISTE** — PyMuPDF + split de páginas
- `services/ocr.py` — **NO EXISTE** — Tesseract OCR wrapper

### Orden de Implementación para Agentes
1. Crear `core/main.py` con FastAPI app
2. Crear endpoint `POST /procesar` que acepta PDF y retorna `ProcesarResponse`
3. Implementar LLM service router en `services/llm/`
4. Implementar PDF processor (PyMuPDF)
5. Implementar OCR fallback (Tesseract)
6. Cambiar `MODO_MOCK = false` en frontend para testing end-to-end

### ✅ Checklist de Implementación Backend (Para Agents)
```
SETUP INICIAL:
☐ Crear .env en inpe-mvp-backend/ (copiar variables de Configuración LLM abajo)
☐ Verificar Tesseract instalado: tesseract --version
☐ Crear core/main.py con FastAPI + CORS
☐ Crear routes/procesar.py con endpoint POST /procesar

IMPLEMENTAR SERVICIOS:
☐ services/llm/__init__.py → router que detecta LLM_PROVIDER
☐ services/llm/cerebras.py → Implementar LLMProvider base + Cerebras
☐ services/llm/ollama.py → Implementar Ollama
☐ services/llm/openrouter.py → Implementar OpenRouter
☐ services/llm/azure.py → Implementar Azure OpenAI
☐ services/pdf_processor.py → PyMuPDF + split_pages()
☐ services/ocr.py → Tesseract wrapper (fallback si PDF escaneado)

TESTING:
☐ pytest test_ocr.py
☐ pytest test_pdf_processor.py
☐ Cambiar MODO_MOCK=false en lib/api.ts
☐ POST a http://localhost:8000/procesar con PDF test
```

---

## Tareas Comunes para Agentes

### Agregar un nuevo campo a ExpedienteData
1. Actualizar `types/expediente.ts` → interfaz `ExpedienteData`
2. Actualizar `schemas.py` → clase Pydantic `ExpedienteExtraido`
3. Actualizar prompts LLM en servicios backend
4. Actualizar `mockData.ts` si es necesario

### Cambiar LLM Provider
1. Editar `.env` → `LLM_PROVIDER=xxx`
2. Copiar variables env requeridas
3. Backend validará al iniciar
4. No necesita cambios de código (abstracto en `services/llm/base.py`)

### Agregar nuevo tipo de página (Clasificación)
1. Actualizar enum `PageClassification.tipo_hoja` en `types/expediente.ts`
2. Agregar color en `PAGE_COLORS` de `lib/colors.ts`
3. Actualizar mock data en `mockData.ts`
4. Backend ajustará prompts LLM automáticamente

### Testing Local
```bash
# Frontend: http://localhost:3000
cd inpe-demo-web && npm run dev

# Backend (si necesitas): http://localhost:8000
cd inpe-mvp-backend
python -m uvicorn core.main:app --reload

# Tests de conectividad LLM
cd BD
python test_gemini.py      # Prueba Cerebras/Gemini
python test_supabase.py    # Prueba Supabase
```

---

## Recursos Clave

- **Colores/UI:** `inpe-demo-web/lib/colors.ts`
- **Mock Data:** `inpe-demo-web/lib/mockData.ts`
- **Tipos:** `inpe-demo-web/types/expediente.ts`
- **Config Backend:** `inpe-mvp-backend/core/config.py`
- **Schemas Pydantic:** `inpe-mvp-backend/models/schemas.py`

---

## ⚠️ Problemas Comunes y Soluciones para Agentes

### 1. Backend no inicia por falta de credenciales LLM
**Síntoma:** `ValueError: CEREBRAS_API_KEY not set` o similar
**Causa:** `.env` no existe o falta la clave API
**Solución:**
```bash
cd inpe-mvp-backend
# Crear .env con las variables necesarias (ver sección Configuración LLM)
# Verificar que TESSERACT_CMD existe:
# Windows: C:\Program Files\Tesseract-OCR\tesseract.exe
# Linux: /usr/bin/tesseract
```

### 2. Tesseract OCR no encontrado
**Síntoma:** `FileNotFoundError: tesseract is not installed`
**Causa:** Tesseract no instalado o ruta incorrecta en `.env`
**Solución:**
- **Windows:** Descargar desde https://github.com/UB-Mannheim/tesseract/wiki
- **Linux:** `sudo apt-get install tesseract-ocr tesseract-ocr-spa`
- **Mac:** `brew install tesseract`
- Actualizar `TESSERACT_CMD` en `.env`

### 3. Frontend sigue en modo mock aunque backend corre
**Síntoma:** Todavía ves datos simulados aunque cambiaste el backend
**Causa:** `MODO_MOCK = true` aún en `lib/api.ts`
**Solución:**
1. Editar `inpe-demo-web/lib/api.ts`
2. Cambiar línea: `const MODO_MOCK = false;`
3. Asegúrate que backend corre en `http://localhost:8000`
4. Refresh browser

### 4. Error de CORS frontend ↔ backend
**Síntoma:** `Access-Control-Allow-Origin` error en console
**Causa:** Backend FastAPI no tiene CORS middleware configurado
**Solución:** En `core/main.py` agregar:
```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 5. Puertos en conflicto
**Síntoma:** `Address already in use: ('0.0.0.0', 8000)` o 3000
**Causa:** Otro proceso usando los puertos
**Solución:**
```bash
# Windows: Ver qué proceso usa puerto 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac: Ver proceso en puerto 8000
lsof -i :8000
kill -9 <PID>
```

### 6. PDF procesado pero no se extraen datos correctamente
**Síntoma:** `success: true` pero `datos` vacío o incompleto
**Causa:** 
- PDF está escaneado (necesita OCR); Tesseract no funcionando
- LLM no recibió prompt correcto
- Campos en expediente no coinciden con schema
**Solución:**
1. Verificar Tesseract funciona: `tesseract test.pdf output`
2. Revisar logs del backend con `LOG_LEVEL=DEBUG`
3. Validar PDF con PyMuPDF: `python -c "import fitz; print(fitz.open('test.pdf'))"`

---

## Notas Importantes

- ⚠️ **Credenciales:** Nunca commitear `.env` — están en `.gitignore`
- 📌 **API Key Cerebras:** Está en plaintext en archivos de prueba (`BD/test_gemini.py`) — revisar antes de producción
- 🌍 **Idioma:** El proyecto está en español (expedientes judiciales peruanos)
- 🎨 **Responsive:** Frontend usa Tailwind CSS — testeado en mobile
- 🚀 **Próximos pasos:** Integración con Supabase para persistencia, mejora de OCR, fine-tuning de prompts LLM

---

## 📖 Referencia Rápida: API Contract

**Endpoint esperado por frontend:**
```
POST /procesar
Content-Type: multipart/form-data
Body:
  file: <PDF binary>

Response (200 OK):
{
  "success": true,
  "datos": {
    "numero_expediente": "2024-PE-001234",
    "imputado_nombre": "Juan",
    "imputado_apellido_paterno": "Pérez",
    "imputado_dni": "12345678",
    "articulo_codigo": "121",
    "articulo_descripcion": "Homicidio simple",
    "condena": "15 años",
    "jornadas_totales": 5475,
    "fecha_recepcion_inpe": "2024-01-15",
    "confianza_global": 0.92,
    ...
  },
  "paginas": [
    {
      "pagina": "1",
      "tipo_hoja": "CARATULA",
      "texto_extraido": "...",
      "metodo_extraccion": "digital",
      "tiempo_procesamiento": 0.23
    },
    ...
  ],
  "stats": {
    "total_paginas": 12,
    "tokens_usados": 4523,
    "proveedor_llm": "cerebras",
    "tiempo_total_segundos": 8.5
  },
  "error": null
}
```

**Schemas Pydantic:** Ver `inpe-mvp-backend/models/schemas.py`
**Tipos TypeScript:** Ver `inpe-demo-web/types/expediente.ts`

---

## 🔗 Archivos Críticos por Tarea

| Tarea | Archivo Clave |
|-------|---|
| Agregar campo a expediente | [`inpe-demo-web/types/expediente.ts`](inpe-demo-web/types/expediente.ts) + [`inpe-mvp-backend/models/schemas.py`](inpe-mvp-backend/models/schemas.py) |
| Cambiar LLM provider | [`inpe-mvp-backend/.env`](inpe-mvp-backend/.env) (o implementar en `services/llm/`) |
| Modificar UI/componentes | [`inpe-demo-web/app/page.tsx`](inpe-demo-web/app/page.tsx) + `components/` |
| Actualizar mock data | [`inpe-demo-web/lib/mockData.ts`](inpe-demo-web/lib/mockData.ts) |
| Ajustar colores/paleta | [`inpe-demo-web/lib/colors.ts`](inpe-demo-web/lib/colors.ts) |
| Crear endpoint `/procesar` | `inpe-mvp-backend/core/main.py` (crear) + `routes/procesar.py` (crear) |
| Implementar LLM service | `inpe-mvp-backend/services/llm/` (implementar clases) |
| PDF processing | `inpe-mvp-backend/services/pdf_processor.py` (crear) |

---

## 📋 Referencia Rápida para Agents

### Comandos Esenciales
```bash
# Frontend dev
cd inpe-demo-web && npm run dev

# Backend dev
cd inpe-mvp-backend && python -m uvicorn core.main:app --reload --port 8000

# Instalar backend
pip install -r requirements.txt

# Validar sintaxis Python
python -m py_compile inpe-mvp-backend/services/llm/base.py
```

### Convenciones del Proyecto
- **Frontend:** TypeScript + `PascalCase` (componentes), Tailwind CSS
- **Backend:** Python + `snake_case` (funciones), Pydantic v2
- **Idioma:** Español (contexto INPE Perú)
- **Modo desarrollo:** Mock por defecto (`MODO_MOCK=true` en `lib/api.ts`)

### Puntos Críticos a Revisar
1. **API Contract:** `POST /procesar` debe retornar `ProcesarResponse` (ver sección "Referencia Rápida: API Contract")
2. **Tipos Compartidos:** `ExpedienteData` en frontend y `ExpedienteExtraido` en backend deben estar sincronizados
3. **Config LLM:** Validar `.env` tiene `LLM_PROVIDER` + credenciales antes de iniciar backend
4. **OCR Fallback:** Si PDF escaneado, necesita Tesseract funcionando (`TESSERACT_CMD` en `.env`)

---


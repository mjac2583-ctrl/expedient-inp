# Expediente INPE — Guía de contexto para Cursor + Claude

## Resumen Ejecutivo

**Proyecto**: Aplicación profesional, local-first y segura para gestión de expedientes judiciales/penitenciarios INPE.

**Objetivo**: Procesar expedientes PDF/imagen, extraer datos complejos usando OCR + LLM local, permitir validación humana, controlar estados, registrar auditoría y generar reportes.

**Stack Principal**:
- Frontend: Next.js + React + TypeScript + Tailwind + shadcn/ui
- Backend: Python + FastAPI
- OCR: Tesseract local
- Extracción: Ollama local con JSON Schema estructurado
- Base de datos: Supabase local/self-hosted (Postgres + Auth + RLS + Storage)
- Contenedores: Docker Compose local
- Versionamiento: GitHub privado
- Gobernanza IA: Reglas en `.cursor/rules/*.mdc`

## Principios de Diseño

### 1. Extracción inteligente
**No usar regex como extracción principal.** El patrón correcto es:
```
PDF/Imagen → OCR por página → segmentación por zonas → clasificación documental 
→ extracción LLM con JSON Schema → validación Pydantic → reglas de negocio 
→ revisión humana → persistencia auditada
```

### 2. Human-in-the-loop obligatorio
- Ningún campo crítico pasa a definitivo sin revisión humana o regla de confianza aprobada.
- Cada extracción debe mostrar confianza, página, bloque visual y texto fuente.

### 3. Auditoría append-only
- Todo cambio de campo, estado, validación o descarga registra: usuario, acción, entidad, valor anterior, valor nuevo, motivo, timestamp.
- No se borra historial de cambios.

### 4. Separación staging/final
- Extracción automática ≠ dato validado.
- Tabla staging provisional hasta revisión humana.

### 5. Privacidad local-first
- No enviar documentos a servicios externos (OCR, LLM locales).
- RLS y autenticación en Supabase para control de acceso.

## Estructura del Proyecto

```text
c:\EXPEDIENTES/
  ├── apps/
  │   ├── web/                    # Next.js (en inpe-demo-web/)
  │   └── api/                    # FastAPI (en inpe-mvp-backend/)
  ├── packages/
  │   └── shared-schemas/         # Esquemas compartidos (opcional)
  ├── infra/
  │   ├── docker-compose.yml
  │   └── supabase/
  │       ├── migrations/
  │       └── seed/
  ├── docs/                       # Documentación del proyecto
  ├── security/                   # Guías de seguridad
  ├── ops/                        # Planes de despliegue y trabajo
  ├── .cursor/
  │   └── rules/                  # Reglas de comportamiento para Cursor/Claude
  ├── BD/                         # Scripts de base de datos (pruebas)
  ├── venb/                       # Entorno virtual Python
  └── CLAUDE.md                   # Este archivo

```

## Documentación Clave

Antes de iniciar cualquier tarea, revisar en este orden:

1. **`docs/01-vision-y-alcance.md`** — Problema, visión, alcance MVP/Full, módulos funcionales, datos a extraer
2. **`docs/02-arquitectura-solucion.md`** — Componentes, flujos, decisiones arquitectónicas, patrones críticos
3. **`docs/03-modelo-datos.md`** — Entidades, relaciones, tablas SQL, esquemas Pydantic
4. **`docs/04-reglas-extraccion.md`** — Reglas del motor OCR/LLM, evidencias visuales, ejemplos
5. **`docs/05-flujos-estados.md`** — Workflow de expedientes, jornadas, notificaciones, cumplimiento
6. **`security/01-seguridad-aplicacion.md`** — Auth MFA, RLS, secretos, auditoría, GitHub
7. **`ops/01-plan-despliegue-local.md`** — Cómo correr todo en Docker Compose local
8. **`ops/02-plan-trabajo.md`** — Plan de construcción por épicas/sprints

## Reglas de Cursor (.cursor/rules/)

Los archivos `.mdc` en `.cursor/rules/` gobiernan cómo Cursor + Claude debe programar:

- `00-project-context.mdc` — Contexto general, stack, principios
- `01-frontend-nextjs.mdc` — Patrones Next.js, componentes, estilos
- `02-backend-fastapi.mdc` — Estructura FastAPI, routers, validación, errores
- `03-extraction-ocr-llm.mdc` — Tesseract, Ollama, schemas, flujos de procesamiento
- `04-security.mdc` — Autenticación, RLS, secretos, auditoría
- `05-database-supabase.mdc` — SQL migrations, seeds, índices, relaciones

**Importante**: Las reglas se cargan automáticamente en Cursor. No es necesario incluirlas en cada prompt, pero es recomendable verificar que se cargan.

## Flujo de Trabajo en Cursor

### Iniciar sesión en Cursor

1. Abrir carpeta del proyecto en Cursor (`c:\EXPEDIENTES`)
2. Verificar que `.cursor/rules/*.mdc` están presentes y cargadas
3. Leer `README.md` y documentación en `docs/`

### Dividir tareas en prompts pequeños

**NO hacer** → "Implementa la app completa"  
**SÍ hacer** → "Implementa el endpoint de carga de expedientes en FastAPI"

### Ejemplos de prompts efectivos

#### Prompt 1 — Estructura base
```
Lee docs/01-vision-y-alcance.md y docs/02-arquitectura-solucion.md.
Crea la estructura monorepo inicial: 
  - apps/web/ (Next.js)
  - apps/api/ (FastAPI)
  - infra/docker-compose.yml
Sin implementar lógica completa aún. Respeta .gitignore y .env.example.
No incluyas secretos ni documentos reales.
```

#### Prompt 2 — Backend FastAPI base
```
Implementa en apps/api una FastAPI profesional con:
  - Routers, services, repositories, schemas
  - core/config.py para configuración centralizada
  - Endpoints iniciales CRUD expedientes: crear, listar, obtener, cargar documento
  - Interfaces limpias para DocumentService y AuditService (sin implementar OCR aún)
  - Validación Pydantic y logs seguros (sin exponer secretos)
```

#### Prompt 3 — SSE de progreso
```
Implementa endpoint SSE en FastAPI para progreso de procesamiento.
Debe emitir eventos JSON: expediente_id, step, progress, message, timestamp.
Crea dummy dummy que el frontend pueda consumir inmediatamente.
```

#### Prompt 4 — Frontend Next.js
```
Implementa en apps/web un Next.js App Router con:
  - Layout principal, bandeja de expedientes, formulario de carga
  - Detalle de expediente con tabs: Resumen, Documentos, Extracción, Jornadas, Auditoría, Notificaciones
  - Consumo de SSE para mostrar progreso
  - Usa TypeScript, Tailwind, shadcn/ui
  - No datos reales: mocks tipados
```

#### Prompt 5 — OCR con Tesseract
```
Implementa servicio OCR en FastAPI:
  - Procesa PDF por página con Tesseract
  - Guarda texto OCR + metadatos por página
  - Emite progreso por SSE
  - No uses regex para extracción: solo OCR bruto y bloques
```

#### Prompt 6 — Ollama extracción
```
Implementa cliente Ollama para extracción estructurada:
  - Usa Pydantic schemas basados en docs/04-reglas-extraccion.md
  - JSON Schema/structured output
  - Temperatura 0 para consistencia
  - Si falla validación, guarda error y permite reintento
```

#### Prompt 7 — Auditoría
```
Implementa AuditService append-only:
  - Cada cambio de campo, estado, validación, descarga registra:
    usuario, acción, entidad, valor_anterior, valor_nuevo, motivo, timestamp
  - Nunca borrar historial
  - Soportar queries: "cambios en campo X", "cambios hechos por usuario Y en fecha Z"
```

#### Prompt 8 — Seguridad Supabase
```
Diseña migraciones SQL iniciales para Supabase:
  - Roles: admin_sistema, registrador, validador, controlador, supervisor, auditor
  - RLS conceptual por rol/fase
  - No inventar claves; usar migraciones versionadas
  - Comentarios claros en SQL
```

## Datos Mínimos a Extraer

- Número de expediente
- Nombre del juzgado
- Imputado, denunciante, vínculo
- Condena de jornadas (cantidad)
- Tipificación del código/artículo, clasificación (delito/falta)
- Nombre del sello del juez ejecutor
- Constancia de paso por penal
- Penal asociado (si aplica)
- Artículo vulnerado/atentado
- Fecha de recepción al INPE
- Fecha de resolución/consentimiento
- Teléfono y dirección del imputado
- Resumen de la condena
- Relación expediente-imputado
- Otros imputados en el mismo expediente
- Posibles expedientes previos del imputado

**Cada dato debe incluir**: valor propuesto, fuente (página/documento), texto soporte, confianza (%), estado validación, usuario validador, fecha validación, historial de cambios.

## Estados del Expediente (Workflow)

```
RECIBIDO 
  → EN_PROCESAMIENTO 
    → EXTRACCION_COMPLETADA 
      → EN_REVISION 
        → VALIDADO o OBSERVADO
          → EN_CUMPLIMIENTO o REMITIDO_A_JUZGADO
            → INCUMPLIMIENTO o CUMPLIDO
              → CERRADO
```

Cada transición de estado registra usuario, fecha, motivo y observaciones.

## Módulos Funcionales (MVP)

### 1. Ingesta
- Carga PDF/imagen, registro de expediente, asociación imputado, estado inicial RECIBIDO

### 2. OCR + Extracción
- OCR por página, segmentación básica, llamada Ollama JSON, validación Pydantic, tabla staging

### 3. Validación Humana
- Revisión campo por campo, corrección, registro de cambios, confirmación para VALIDADO

### 4. Gestión de Estados
- Transiciones seguras entre estados, auditoría de cambios de estado

### 5. Jornadas
- Registro de jornadas impuestas (base 10 horas), cumplimiento, inasistencia, alertas por vencimiento

### 6. Reportes
- Grilla expedientes, filtros, exportación Excel

## Seguridad (Líneas de Defensa)

1. **Autenticación**: Supabase Auth + MFA
2. **Autorización**: Row Level Security (RLS) por rol
3. **Cifrado**: Datos sensibles cifrados en reposo/tránsito
4. **Auditoría**: Append-only, inmutable, rastreable
5. **Secretos**: `.env.local` (nunca en repo), variables de entorno en despliegue
6. **Logs**: Sin exponer PII, API keys, tokens
7. **Validación**: Pydantic (backend), TypeScript (frontend)

Ref: `security/01-seguridad-aplicacion.md`

## Variables de Entorno Clave

Ver `.env.example`:

```
# Backend FastAPI
FASTAPI_ENV=local|production
FASTAPI_PORT=8000
FASTAPI_LOG_LEVEL=INFO

# Supabase local
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...

# Ollama local
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=mistral o llama2

# Tesseract
TESSERACT_PATH=/usr/bin/tesseract (Linux) o similar

# Storage
STORAGE_PATH=/tmp/expedientes_storage o similar

# SMTP (notificaciones)
SMTP_SERVER=...
SMTP_PORT=...
SMTP_USER=...
SMTP_PASSWORD=...

# Database
DATABASE_URL=postgres://...

# JWT Secret
JWT_SECRET=...

# Auditoría
AUDIT_TABLE_RETENTION_DAYS=3650  # 10 años
```

## Docker Compose Local

Ref: `ops/01-plan-despliegue-local.md`

```bash
# Clonar e iniciar
git clone https://github.com/mjac2583-ctrl/expedient-inp.git
cd expedient-inp

# Crear .env local desde .env.example
cp .env.example .env.local

# Docker Compose (Supabase, Postgres, Redis opcionales)
docker compose up -d

# FastAPI
cd apps/api
pip install -r requirements.txt
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Next.js
cd ../../apps/web
npm install
npm run dev  # http://localhost:3000
```

## Decisiones Arquitectónicas

| Decisión | Opción | Razón |
|---|---|---|
| Extracción | OCR + LLM JSON Schema | Expedientes variables; regex no escala |
| Seguridad | Supabase Auth + MFA + RLS | Control por usuario/rol/fase |
| Procesamiento | FastAPI workers locales | Control, trazabilidad, separación frontend |
| Streaming | SSE | Progreso unidireccional servidor → navegador |
| Repositorio | GitHub privado | Versionamiento, PR, CI posterior |
| Despliegue | Docker Compose local | Reproducible en laptop/servidor local |
| Auditoría | Tabla append-only | Evidencia inmutable de quién cambió qué y cuándo |

## Patrones Críticos

1. **Human-in-the-loop**: Revisión obligatoria antes de datos definitivos
2. **Evidencia por campo**: Texto fuente + ubicación aproximada + confianza
3. **Idempotencia**: Reprocesar ≠ duplicar; crear nueva versión de extracción
4. **Auditoría inmutable**: No borrar historial de cambios
5. **Staging/Final**: Extracción automática separada de dato validado
6. **Privacidad local**: No enviar documentos a servicios externos

## Paso a Paso: Primeros Pasos en Cursor

1. **Leer documentación**
   ```
   docs/01-vision-y-alcance.md
   docs/02-arquitectura-solucion.md
   security/01-seguridad-aplicacion.md
   ```

2. **Verificar reglas Cursor**
   ```
   .cursor/rules/*.mdc (deben estar presentes)
   ```

3. **Solicitar estructura monorepo**
   - Usar ejemplo de Prompt 1 anterior
   - Revisar generado vs. documento `02-arquitectura-solucion.md`

4. **Desarrollar módulo a módulo**
   - Prompt 2: Backend FastAPI base
   - Prompt 3: SSE
   - Prompt 4: Frontend
   - Prompt 5-8: Módulos específicos

5. **Testear localmente**
   - Docker Compose + curl/Postman/Thunder Client
   - Frontend en http://localhost:3000
   - API en http://localhost:8000/docs

6. **Commit + Push**
   ```bash
   git add .
   git commit -m "feat: implementa [módulo]"
   git push origin main
   ```

## Enlaces Útiles

- **GitHub repo**: https://github.com/mjac2583-ctrl/expedient-inp.git
- **Documentación**: Ver `docs/` y `security/`, `ops/`
- **Reglas Cursor**: `.cursor/rules/`

## Notas Finales

- Este es un proyecto profesional para INPE (Instituto Nacional Penitenciario): actuar con responsabilidad
- Datos sensibles: nunca en logs, nunca en commits, nunca en secretos no cifrados
- Cualquier pregunta sobre requisitos: revisar documentación primero
- Cualquier ambigüedad: escalar a stakeholder antes de asumir

---

**Última actualización**: 2026-06-23  
**Autores**: Cursor + Claude  
**Licencia**: Privada

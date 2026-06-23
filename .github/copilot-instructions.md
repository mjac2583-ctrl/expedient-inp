# GitHub Copilot Global Instructions

## Proyecto: Expediente INPE

Aplicación profesional, local-first y segura para gestión de expedientes judiciales/penitenciarios.

## Stack Tecnológico

- **Frontend**: Next.js + React + TypeScript + Tailwind + shadcn/ui
- **Backend**: Python + FastAPI
- **OCR**: Tesseract local
- **Extracción**: Ollama local con JSON Schema
- **Base de datos**: Supabase (Postgres + Auth + RLS + Storage)
- **Contenedores**: Docker Compose local
- **Repositorio**: GitHub privado

## Principios Clave

### 1. No usar Regex para Extracción
El patrón correcto es:
```
PDF/Imagen → OCR → Segmentación → Clasificación → LLM JSON Schema → Validación Pydantic → Reglas → Revisión Humana → Auditoría
```

### 2. Human-in-the-loop Obligatorio
- Ningún campo crítico pasa a definitivo sin revisión humana
- Mostrar: valor, confianza (%), página, bloque visual, texto fuente

### 3. Auditoría Append-only
- Todo cambio registra: usuario, acción, entidad, valor_anterior, valor_nuevo, motivo, timestamp
- Nunca borrar historial

### 4. Separación Staging/Final
- Extracción automática ≠ dato validado
- Tabla staging provisional hasta revisión humana

### 5. Privacidad Local-first
- No enviar documentos a servicios externos
- RLS y autenticación en Supabase

## Generales

- **Código profesional**: Usar type hints, validación, manejo de errores
- **Sin PII en logs**: Nunca exponer datos personales o sensibles
- **Idempotencia**: Reprocesar ≠ duplicar; crear nuevas versiones
- **Documentación**: Comentarios solo si WHY no es obvio
- **Seguridad**: Variables de entorno, secretos en .env.local
- **Testing**: Validación en tiempo de desarrollo, no solo auditoría

## Decisiones Arquitectónicas

| Aspecto | Decisión | Razón |
|---|---|---|
| Extracción | OCR + LLM JSON Schema | Expedientes variables; regex no escala |
| Seguridad | Supabase Auth + MFA + RLS | Control por usuario/rol |
| Streaming | SSE | Progreso unidireccional servidor → navegador |
| Despliegue | Docker Compose local | Reproducible en cualquier máquina |
| Auditoría | Tabla append-only | Evidencia inmutable |

## Acceso a Documentación

Antes de cualquier tarea, revisar en orden:
1. `docs/01-vision-y-alcance.md` - Alcance y módulos
2. `docs/02-arquitectura-solucion.md` - Componentes y flujos
3. `docs/03-modelo-datos.md` - Entidades y schemas
4. `docs/04-reglas-extraccion.md` - Reglas OCR/LLM
5. `security/01-seguridad-aplicacion.md` - Seguridad y auditoría

## Estructura del Proyecto

```
EXPEDIENTES/
├── apps/
│   ├── web/              # Next.js + React
│   └── api/              # FastAPI + Python
├── infra/
│   ├── docker-compose.yml
│   └── supabase/
├── docs/                 # Documentación del proyecto
├── security/             # Guías de seguridad
├── ops/                  # Planes y scripts
├── .github/
│   ├── copilot-instructions.md
│   ├── instructions/
│   └── prompts/
├── BD/                   # Scripts de prueba
└── AGENTS.md            # Manual del agente
```

## Estados del Expediente

```
RECIBIDO → EN_PROCESAMIENTO → EXTRACCION_COMPLETADA → EN_REVISION 
→ VALIDADO/OBSERVADO → EN_CUMPLIMIENTO/REMITIDO_A_JUZGADO 
→ INCUMPLIMIENTO/CUMPLIDO → CERRADO
```

Cada transición registra: usuario, fecha, motivo, observaciones.

## Módulos MVP

1. **Ingesta**: Carga PDF/imagen, registro, asociación con imputado
2. **OCR + Extracción**: Tesseract por página, Ollama JSON, validación Pydantic
3. **Validación Humana**: Revisión campo por campo, correcciones, confirmación
4. **Gestión de Estados**: Transiciones seguras con auditoría
5. **Jornadas**: Registro de cumplimiento, inasistencia, alertas
6. **Reportes**: Grillas filtradas, exportación Excel

## Variables de Entorno Requeridas

```
FASTAPI_ENV=local|production
FASTAPI_PORT=8000
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=mistral|llama2
DATABASE_URL=postgres://...
JWT_SECRET=...
```

## Comandos Locales

```bash
# Docker Compose
docker compose up -d

# Backend FastAPI
cd apps/api
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

# Frontend Next.js
cd apps/web
npm install
npm run dev  # http://localhost:3000
```

## Links Importantes

- **Repo**: https://github.com/mjac2583-ctrl/expedient-inp.git
- **Documentación**: Ver `docs/`, `security/`, `ops/`
- **Contacto**: [Definir según equipo]

---

**Última actualización**: 2026-06-23  
**Para**: GitHub Copilot / VS Code Agent

# 02. Arquitectura de solución

## Vista general

```mermaid
flowchart LR
    U[Usuario INPE] --> FE[Next.js React Frontend]
    FE -->|REST| API[FastAPI Backend]
    FE -->|SSE progreso| API
    API --> OCR[Tesseract OCR]
    API --> OLL[Ollama LLM Local]
    API --> DB[(Supabase Postgres)]
    API --> ST[(Supabase Storage)]
    API --> MAIL[Servicio Notificaciones/Correo]
    API --> XLS[Generador Excel/Documentos]
    DB --> AUD[(Auditoría y RLS)]
```

## Componentes

### 1. Frontend — Next.js + React
Responsabilidades:

- Carga de expedientes.
- Bandeja de casos.
- Grillas filtrables.
- Visor de PDF/imagen.
- Panel de extracción por campo.
- Corrección/validación manual.
- Vista de workflow y trazabilidad.
- Gestión de jornadas.
- Dashboards operativos.
- Consumo de SSE para mostrar progreso de OCR/extracción.

### 2. Backend — FastAPI
Responsabilidades:

- API REST.
- Orquestación del procesamiento.
- SSE de progreso.
- Lectura de PDF/imágenes.
- OCR por página.
- Llamada a Ollama.
- Validación Pydantic.
- Reglas de negocio.
- Persistencia en Supabase.
- Auditoría.
- Generación de Excel/documentos.
- Notificaciones.

### 3. OCR — Tesseract local
Responsabilidades:

- Extraer texto por página.
- Generar coordenadas/bloques cuando sea viable.
- Guardar salida OCR por página para auditoría.

### 4. LLM local — Ollama
Responsabilidades:

- Recibir texto OCR y contexto del documento.
- Extraer campos complejos sin depender de regex.
- Responder con JSON Schema estricto.
- Señalar evidencia textual y posible página.
- Sugerir inconsistencias.

### 5. Supabase local
Responsabilidades:

- Autenticación de usuarios.
- MFA.
- Postgres.
- Storage de documentos.
- Row Level Security.
- Auditoría.

### 6. Servicio de notificaciones
Responsabilidades:

- Correo al controlador.
- Correo al registrador.
- Correo al imputado si aplica y existe consentimiento/dato válido.
- Correo/notificación al juzgado cuando el flujo lo requiera.
- Registro de envío, fallo, reintento y plantilla usada.

## Flujo de extracción profesional

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as FastAPI
    participant ST as Storage
    participant OCR as Tesseract
    participant LLM as Ollama
    participant DB as Postgres

    FE->>API: POST /expedientes/upload
    API->>ST: Guarda archivo original
    API->>DB: Crea expediente RECIBIDO
    FE->>API: GET /expedientes/{id}/stream
    API-->>FE: SSE: inicio procesamiento
    API->>OCR: OCR por página
    OCR-->>API: texto + bloques
    API-->>FE: SSE: páginas OCR procesadas
    API->>LLM: extracción con JSON Schema
    LLM-->>API: JSON estructurado
    API->>API: validación Pydantic + reglas
    API->>DB: guarda extracción staging
    API-->>FE: SSE: extracción completada
    FE->>API: usuario valida/corrige
    API->>DB: guarda datos finales + auditoría
```

## Decisiones de arquitectura

| Decisión | Recomendación | Motivo |
|---|---|---|
| Extracción | OCR + LLM JSON Schema | Los expedientes son variables; regex no escala. |
| Seguridad | Supabase Auth + MFA + RLS | Control por usuario/rol/fase. |
| Procesamiento | FastAPI workers locales | Control, trazabilidad y separación del frontend. |
| Streaming | SSE | Progreso de extracción es unidireccional servidor → navegador. |
| Repositorio | GitHub privado | Versionamiento, PR, ramas, CI posterior. |
| Despliegue | Docker Compose local | Reproducible en laptop/servidor local. |
| Auditoría | Tabla append-only | Evidencia de quién cambió qué campo y cuándo. |

## Arquitectura de carpetas sugerida

```text
inpe-expedientes/
  apps/
    web/                    # Next.js
    api/                    # FastAPI
  packages/
    shared-schemas/          # JSON Schema/Zod opcional
  infra/
    docker-compose.yml
    supabase/
      migrations/
      seed/
  docs/
  security/
  ops/
  .cursor/
    rules/
```

## Patrones críticos

1. **Human-in-the-loop obligatorio**: ningún campo crítico pasa a definitivo sin revisión o regla de confianza aprobada.
2. **Evidencia por campo**: cada extracción debe guardar texto fuente y ubicación aproximada.
3. **Idempotencia de procesamiento**: reprocesar un expediente no debe duplicar datos; debe crear nueva versión de extracción.
4. **Auditoría append-only**: no borrar historial de cambios.
5. **Separación staging/final**: extracción automática ≠ dato validado.
6. **Privacidad local-first**: no enviar documentos a servicios externos.

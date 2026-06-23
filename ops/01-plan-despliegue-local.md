# 01. Plan de despliegue local

## Objetivo
Ejecutar la solución en local o servidor on-premise usando contenedores, manteniendo documentos, base de datos, OCR y LLM dentro de la red local.

## Contenedores sugeridos

```text
inpe-web       Next.js frontend
inpe-api       FastAPI backend
inpe-supabase  Stack Supabase local/self-hosted
inpe-ollama    Ollama server local
inpe-worker    Worker OCR/extracción opcional
```

## Variante simple para MVP

- `web`: Next.js.
- `api`: FastAPI.
- `supabase`: levantado con Supabase CLI o docker compose self-hosted.
- `ollama`: instalado localmente en host o contenedor separado.
- `tesseract`: instalado dentro del contenedor API o en host.

## Puertos sugeridos

| Servicio | Puerto |
|---|---:|
| Next.js | 3000 |
| FastAPI | 8000 |
| Ollama | 11434 |
| Supabase API | 54321/8000 según modo |
| Supabase DB | 54322/5432 según modo |
| Supabase Studio | 54323/3000 según modo |

## Variables de entorno

Usar `.env` local basado en `.env.example`.

Variables mínimas:

- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`
- `OLLAMA_BASE_URL`
- `OLLAMA_MODEL`
- `TESSERACT_CMD`
- `APP_ENV`
- `JWT_SECRET` si aplica backend propio.

## Docker Compose conceptual

```yaml
services:
  web:
    build: ./apps/web
    ports:
      - "3000:3000"
    env_file:
      - .env
    depends_on:
      - api

  api:
    build: ./apps/api
    ports:
      - "8000:8000"
    env_file:
      - .env
    volumes:
      - ./data/uploads:/app/data/uploads
      - ./data/ocr:/app/data/ocr
    depends_on:
      - ollama

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama:/root/.ollama

volumes:
  ollama:
```

## Pasos de despliegue local

1. Crear repo privado.
2. Crear estructura `apps/web`, `apps/api`, `infra`, `docs`.
3. Copiar estos Markdown y reglas Cursor.
4. Crear `.env` desde `.env.example`.
5. Levantar Supabase local.
6. Descargar modelo Ollama elegido.
7. Validar Tesseract.
8. Levantar FastAPI.
9. Levantar Next.js.
10. Cargar expediente sintético.
11. Ver progreso SSE.
12. Validar extracción.
13. Exportar Excel.
14. Probar auditoría.
15. Probar RLS/MFA.

## Criterios de aceptación técnica

- La app corre sin internet para extracción.
- Un expediente se carga y se guarda.
- OCR genera texto por página.
- LLM devuelve JSON válido.
- Usuario corrige y guarda dato validado.
- Cada cambio queda auditado.
- Exportación Excel funciona.
- Un usuario sin rol no puede acceder a expedientes ajenos.
- `.env` no está versionado.

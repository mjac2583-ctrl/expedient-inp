# 02. Plan de trabajo

## Épica 0 — Base del proyecto

- Crear repo GitHub privado.
- Crear estructura monorepo.
- Configurar Cursor rules.
- Configurar `.gitignore` y `.env.example`.
- Crear docker compose base.
- Definir modelo de datos inicial.

## Épica 1 — Frontend base

- Layout principal.
- Login.
- Dashboard.
- Bandeja de expedientes.
- Pantalla de carga.
- Pantalla de detalle.
- Componentes de grilla, estados, marcas y filtros.

## Épica 2 — Backend base

- FastAPI app.
- Configuración por variables de entorno.
- Conexión Supabase/Postgres.
- Endpoints de expedientes.
- Endpoints de documentos.
- Auditoría middleware/service.

## Épica 3 — OCR

- Carga de PDF.
- Conversión a imágenes.
- OCR por página con Tesseract.
- Guardado de texto OCR.
- SSE de progreso.

## Épica 4 — Extracción LLM

- Cliente Ollama.
- Pydantic schemas.
- Prompt base.
- Extracción por fragmentos.
- Validación JSON.
- Reintentos controlados.
- Registro de confianza/evidencia.

## Épica 5 — Revisión humana

- Pantalla campo por campo.
- Edición de valores.
- Estado de validación.
- Comparación valor extraído vs validado.
- Auditoría de cambios.

## Épica 6 — Workflow y jornadas

- Máquina de estados.
- Control de transiciones.
- Registro de jornadas.
- Inasistencias.
- Alertas por vencimiento/cumplimiento.

## Épica 7 — Reportes y documentos

- Exportación Excel.
- Reporte por fechas.
- Reporte de cumplimiento.
- Plantillas de comunicación.
- Registro de notificaciones.

## Épica 8 — Seguridad

- Supabase Auth.
- MFA.
- RLS.
- Roles.
- Pruebas de acceso horizontal/vertical.
- Protección de secretos.

## Orden recomendado para programar en Cursor

1. Generar monorepo y configuración base.
2. Crear backend FastAPI mínimo.
3. Crear frontend Next.js mínimo.
4. Crear modelo de datos/migraciones.
5. Implementar carga de expediente.
6. Implementar SSE de progreso dummy.
7. Implementar OCR real.
8. Implementar extracción Ollama con JSON Schema.
9. Implementar revisión humana.
10. Implementar auditoría.
11. Implementar jornadas.
12. Implementar reportes Excel.
13. Implementar seguridad/RLS/MFA.
14. Endurecer despliegue local.

## Definition of Done global

- Código tipado y probado mínimamente.
- Sin secretos en commits.
- Logs sin datos sensibles completos.
- Auditoría funcional.
- RLS probado.
- Docker local documentado.
- Datos de prueba sintéticos.
- UX permite validar antes de guardar definitivo.

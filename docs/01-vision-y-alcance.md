# 01. Visión y alcance — Expediente INPE

## Problema
Los expedientes pasan por varias manos, contienen hojas heterogéneas, sellos, resoluciones, constancias, datos judiciales, datos del imputado, jornadas, firmas, fechas y evidencias. La extracción por regex no es suficiente porque el texto puede variar por juzgado, formato, escaneo, calidad de OCR y orden documental.

## Visión de solución
Construir una plataforma local que permita:

1. Cargar expedientes PDF o imágenes.
2. Procesar documentos con OCR local.
3. Clasificar páginas o secciones relevantes.
4. Extraer datos judiciales y penitenciarios mediante LLM local con esquema estructurado.
5. Mostrar el dato extraído, confianza, página, bloque/zona visual y texto fuente.
6. Permitir revisión humana antes de guardar o generar acciones.
7. Controlar estados, responsables, marcas, observaciones, auditoría y cumplimiento de jornadas.
8. Generar Excel/reportes/documentos/notificaciones/correos.
9. Proteger información sensible con autenticación, MFA, RLS, auditoría y control de acceso.

## Alcance funcional MVP

### Módulo 1 — Ingesta de expediente
- Carga de PDF/imagen.
- Registro de expediente con correlativo.
- Asociación con imputado.
- Estado inicial: `RECIBIDO`.
- Guardado local/Supabase Storage.

### Módulo 2 — OCR y extracción
- OCR por página con Tesseract.
- Extracción de texto bruto por página.
- Segmentación básica por página y bloques.
- Llamada a Ollama para JSON estructurado.
- Validación Pydantic.
- Persistencia provisional en tabla staging.
- Visualización de campos detectados para corrección.

### Módulo 3 — Validación humana
- Pantalla de revisión.
- Corrección campo por campo.
- Registro de quién modificó, cuándo, valor anterior, valor nuevo y motivo.
- Confirmación para pasar a `VALIDADO`.

### Módulo 4 — Gestión de estados
Estados iniciales sugeridos:

- `RECIBIDO`
- `EN_PROCESAMIENTO`
- `EXTRACCION_COMPLETADA`
- `EN_REVISION`
- `VALIDADO`
- `OBSERVADO`
- `EN_CUMPLIMIENTO`
- `INCUMPLIMIENTO`
- `CUMPLIDO`
- `CERRADO`
- `REMITIDO_A_JUZGADO`

### Módulo 5 — Jornadas
- Jornada base: 10 horas.
- Registro de total de jornadas impuestas.
- Conversión a horas/días según regla definida.
- Registro de cumplimiento por jornada.
- Registro de inasistencia.
- Alertas por vencimiento, incumplimiento o cumplimiento completo.

### Módulo 6 — Reportes
- Grilla de expedientes.
- Filtros por fecha, estado, juzgado, imputado, vencimiento, cumplimiento.
- Exportación Excel.
- Reporte de expedientes por fecha de recepción, resolución, estado, persona, inconsistencias.

## Alcance Full posterior
- Evidencia visual con bounding boxes por campo.
- Mapa georreferenciado de dirección del imputado.
- Detección avanzada de sellos/firmas.
- Detección de duplicados por imputado entre expedientes.
- Motor de reglas versionado.
- Generación automática de documentos a juzgado/controlador/imputado.
- Bandeja de notificaciones internas.
- Integración con correo institucional/SMTP local.
- Dashboard BI operacional.

## Datos mínimos a extraer

- Número de expediente.
- Nombre del juzgado.
- Imputado.
- Denunciante.
- Vínculo con el denunciado.
- Condena de jornadas.
- Tipificación del código/artículo.
- Clasificación: delito o falta.
- Nombre del sello del juez ejecutor en hoja resumen de control.
- Constancia de paso por penal.
- Penal asociado, si aplica.
- Artículo vulnerado/atentado.
- Fecha de recepción al INPE.
- Fecha de resolución/consentimiento de sentencia.
- Teléfono del imputado.
- Dirección del imputado.
- Resumen de la condena.
- Relación expediente-imputado.
- Otros imputados en el mismo expediente.
- Posibles expedientes previos del mismo imputado.

## Principio de diseño
Todo dato extraído debe tener:

- Valor propuesto.
- Fuente: página/documento/sección.
- Texto soporte.
- Confianza.
- Estado de validación.
- Usuario validador.
- Fecha de validación.
- Historial de cambios.

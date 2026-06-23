# 03. Modelo de datos

## Entidades principales

```mermaid
erDiagram
    usuarios ||--o{ expedientes : registra
    expedientes ||--o{ expediente_documentos : contiene
    expedientes ||--o{ expediente_imputados : relaciona
    imputados ||--o{ expediente_imputados : aparece_en
    expedientes ||--o{ extracciones : tiene
    extracciones ||--o{ extraccion_campos : contiene
    expedientes ||--o{ cambios_auditoria : registra
    expedientes ||--o{ jornadas : controla
    jornadas ||--o{ asistencias_jornada : tiene
    expedientes ||--o{ notificaciones : genera
    expedientes ||--o{ marcas : etiqueta
```

## Tabla: expedientes

Campos sugeridos:

- `id UUID PK`
- `correlativo TEXT UNIQUE`
- `numero_expediente TEXT`
- `estado TEXT`
- `fecha_recepcion_inpe DATE`
- `fecha_resolucion_consentida DATE`
- `juzgado_nombre TEXT`
- `resumen_condena TEXT`
- `clasificacion_ilicito TEXT` — delito/falta/indeterminado.
- `articulo_tipificacion TEXT`
- `articulo_atentado TEXT`
- `paso_por_penal BOOLEAN`
- `penal_nombre TEXT`
- `sello_juez_ejecutor TEXT`
- `created_by UUID`
- `created_at TIMESTAMP`
- `updated_at TIMESTAMP`

## Correlativo identificador

Regla propuesta:

```text
{PRIMER_APELLIDO_NORMALIZADO}-{YYYY}-{SECUENCIAL_6}
```

Ejemplo:

```text
PEREZ-2026-000123
```

Si el apellido no se detecta:

```text
SINAPELLIDO-2026-000123
```

## Tabla: imputados

- `id UUID PK`
- `tipo_documento TEXT`
- `numero_documento TEXT`
- `nombres TEXT`
- `apellido_paterno TEXT`
- `apellido_materno TEXT`
- `telefono TEXT`
- `direccion TEXT`
- `direccion_referencia TEXT`
- `geo_lat NUMERIC NULL`
- `geo_lng NUMERIC NULL`
- `created_at TIMESTAMP`

## Tabla: expediente_imputados

Permite varios imputados por expediente y un imputado en varios expedientes.

- `id UUID PK`
- `expediente_id UUID FK`
- `imputado_id UUID FK`
- `rol TEXT` — principal/secundario/coimputado.
- `es_principal BOOLEAN`
- `fuente_extraccion_id UUID`

## Tabla: extracciones

- `id UUID PK`
- `expediente_id UUID FK`
- `version INT`
- `modelo_ollama TEXT`
- `prompt_version TEXT`
- `schema_version TEXT`
- `estado TEXT` — pendiente/en_proceso/completada/fallida/validada.
- `confianza_global NUMERIC`
- `created_by UUID`
- `created_at TIMESTAMP`

## Tabla: extraccion_campos

- `id UUID PK`
- `extraccion_id UUID FK`
- `campo TEXT`
- `valor_extraido TEXT`
- `valor_validado TEXT NULL`
- `confianza NUMERIC`
- `estado_validacion TEXT` — pendiente/aceptado/corregido/rechazado.
- `pagina INT`
- `bbox JSONB NULL` — coordenadas aproximadas si existen.
- `texto_fuente TEXT`
- `observacion TEXT`
- `validado_por UUID NULL`
- `validado_at TIMESTAMP NULL`

## Tabla: cambios_auditoria

Append-only.

- `id UUID PK`
- `entidad TEXT`
- `entidad_id UUID`
- `campo TEXT`
- `valor_anterior TEXT`
- `valor_nuevo TEXT`
- `accion TEXT` — create/update/delete/estado/validacion/envio.
- `motivo TEXT`
- `usuario_id UUID`
- `created_at TIMESTAMP`
- `ip_origen TEXT NULL`

## Tabla: jornadas

- `id UUID PK`
- `expediente_id UUID FK`
- `total_jornadas INT`
- `horas_por_jornada INT DEFAULT 10`
- `horas_totales INT GENERATED`
- `jornadas_cumplidas INT`
- `jornadas_pendientes INT`
- `estado TEXT`
- `fecha_inicio DATE`
- `fecha_vencimiento DATE`

## Tabla: asistencias_jornada

- `id UUID PK`
- `jornada_id UUID FK`
- `numero_jornada INT`
- `fecha DATE`
- `horas_registradas NUMERIC`
- `estado TEXT` — cumplida/parcial/inasistencia/reprogramada.
- `registrado_por UUID`
- `observacion TEXT`
- `evidencia_url TEXT NULL`
- `created_at TIMESTAMP`

## Tabla: notificaciones

- `id UUID PK`
- `expediente_id UUID FK`
- `tipo TEXT` — alerta_vencimiento/incumplimiento/cumplimiento/comunicacion_juzgado.
- `destinatario TEXT`
- `canal TEXT` — email/interno/documento.
- `estado TEXT` — pendiente/enviado/fallido.
- `payload JSONB`
- `sent_at TIMESTAMP NULL`
- `created_at TIMESTAMP`

## Tabla: marcas

- `id UUID PK`
- `expediente_id UUID FK`
- `marca TEXT`
- `color TEXT`
- `descripcion TEXT`
- `created_by UUID`
- `created_at TIMESTAMP`

## Inconsistencias sugeridas a detectar

- Fecha de recepción INPE posterior a fecha consentida.
- Condena de jornadas no detectada o no numérica.
- Artículo detectado sin clasificación delito/falta.
- Nombre de imputado vacío.
- Teléfono/dirección ausente.
- Juez/sello no encontrado en hoja resumen.
- Se menciona penal pero no existe constancia.
- Mismo imputado aparece en expedientes diferentes.
- Denunciante igual a imputado sin explicación.
- Número de expediente con formatos conflictivos en páginas distintas.

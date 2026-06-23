# 04. Reglas de extracción OCR + LLM

## Principio
No usar regex como motor principal. Regex solo se permite para normalización puntual: fechas, teléfonos, artículos, números de expediente, limpieza de OCR y validaciones simples.

La extracción debe ser semántica, estructurada y verificable.

## Pipeline

1. Convertir PDF a páginas/imágenes.
2. OCR por página con Tesseract.
3. Guardar texto OCR bruto por página.
4. Si está disponible, guardar bloques y coordenadas OCR.
5. Clasificar página/sección:
   - resolución/sentencia
   - hoja resumen de control
   - constancia de penal
   - datos del imputado
   - notificación
   - otros
6. Enviar al LLM local fragmentos relevantes con instrucciones y JSON Schema.
7. Validar salida con Pydantic.
8. Normalizar valores.
9. Ejecutar reglas de consistencia.
10. Mostrar campo + evidencia + página + confianza al usuario.

## JSON objetivo de extracción

```json
{
  "numero_expediente": {
    "valor": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "juzgado_nombre": {
    "valor": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "imputados": [
    {
      "nombres": "",
      "apellido_paterno": "",
      "apellido_materno": "",
      "documento": "",
      "telefono": "",
      "direccion": "",
      "pagina": null,
      "texto_fuente": "",
      "confianza": 0.0
    }
  ],
  "denunciante": {
    "valor": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "vinculo_con_denunciado": {
    "valor": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "condena_jornadas": {
    "cantidad": null,
    "horas_por_jornada": 10,
    "horas_totales": null,
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "tipificacion": {
    "articulo_codigo": "",
    "descripcion": "",
    "clasificacion": "delito|falta|indeterminado",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "sello_juez_ejecutor": {
    "nombre_detectado": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "constancia_penal": {
    "paso_por_penal": null,
    "penal_nombre": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "fechas": {
    "fecha_recepcion_inpe": {
      "valor": "",
      "pagina": null,
      "texto_fuente": "",
      "confianza": 0.0
    },
    "fecha_resolucion_consentida": {
      "valor": "",
      "pagina": null,
      "texto_fuente": "",
      "confianza": 0.0
    }
  },
  "resumen_condena": {
    "valor": "",
    "pagina": null,
    "texto_fuente": "",
    "confianza": 0.0
  },
  "inconsistencias": [
    {
      "codigo": "",
      "descripcion": "",
      "severidad": "baja|media|alta",
      "pagina": null,
      "texto_fuente": ""
    }
  ]
}
```

## Prompt base para extracción

```text
Eres un extractor experto de expedientes judiciales/penitenciarios INPE.
Tu tarea es extraer ÚNICAMENTE datos presentes o inferibles directamente del texto OCR entregado.
No inventes datos. Si un campo no aparece, devuelve null o cadena vacía según el esquema.
Debes devolver JSON válido ajustado exactamente al esquema.
Para cada campo, incluye página, texto fuente y confianza.
Si existen datos contradictorios, registra una inconsistencia.
La condena de jornadas debe considerar 10 horas por jornada.
Clasifica si la tipificación corresponde a delito, falta o indeterminado solo si el texto lo permite.
```

## Reglas de confianza

- `>= 0.90`: valor fuerte, aun así visible al usuario.
- `0.70 - 0.89`: requiere revisión humana.
- `< 0.70`: marcar como observado.
- Campos críticos siempre requieren validación: imputado, expediente, juzgado, jornadas, fechas, artículo, clasificación delito/falta.

## Evidencia visual

MVP:

- Mostrar página y texto fuente.
- Resaltar texto si se puede mapear por OCR.

Full:

- Guardar `bbox` por campo.
- Renderizar bounding box arriba del PDF/imagen.
- Permitir clic en campo → navegar a página/zona.

## Normalizaciones permitidas

- Fechas a `YYYY-MM-DD`.
- Teléfono a dígitos limpios.
- Nombres en mayúsculas solo para búsqueda, preservando original.
- Artículo/código en formato canónico.
- Correlativo por primer apellido.

## Nunca hacer

- No asumir un dato si solo aparece parcialmente.
- No sobrescribir valor validado con nueva extracción automática.
- No enviar PDFs a servicios externos.
- No guardar claves en código.
- No permitir descarga masiva sin control de rol/auditoría.

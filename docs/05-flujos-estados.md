# 05. Flujos, estados, jornadas y notificaciones

## Workflow de expediente

```mermaid
stateDiagram-v2
    [*] --> RECIBIDO
    RECIBIDO --> EN_PROCESAMIENTO
    EN_PROCESAMIENTO --> EXTRACCION_COMPLETADA
    EXTRACCION_COMPLETADA --> EN_REVISION
    EN_REVISION --> VALIDADO
    EN_REVISION --> OBSERVADO
    OBSERVADO --> EN_REVISION
    VALIDADO --> EN_CUMPLIMIENTO
    EN_CUMPLIMIENTO --> INCUMPLIMIENTO
    EN_CUMPLIMIENTO --> CUMPLIDO
    INCUMPLIMIENTO --> EN_CUMPLIMIENTO
    CUMPLIDO --> CERRADO
    CERRADO --> REMITIDO_A_JUZGADO
```

## Reglas por estado

| Estado | Quién actúa | Acción |
|---|---|---|
| RECIBIDO | Registrador | Carga expediente. |
| EN_PROCESAMIENTO | Sistema | OCR + extracción. |
| EXTRACCION_COMPLETADA | Sistema | Existen campos propuestos. |
| EN_REVISION | Registrador/Validador | Corrige y confirma campos. |
| OBSERVADO | Registrador/Validador | Resuelve inconsistencias. |
| VALIDADO | Validador | Datos cerrados para gestión. |
| EN_CUMPLIMIENTO | Controlador | Registra jornadas/asistencia. |
| INCUMPLIMIENTO | Controlador | Registra inasistencia y notifica. |
| CUMPLIDO | Sistema/Controlador | Total de jornadas cumplido. |
| CERRADO | Responsable | Genera documentos finales. |
| REMITIDO_A_JUZGADO | Sistema/Responsable | Comunicación enviada/registrada. |

## Control de jornadas

Regla base:

```text
horas_totales = total_jornadas * 10
```

Cada jornada se registra como evento individual:

- Número de jornada.
- Fecha.
- Horas realizadas.
- Estado: cumplida, parcial, inasistencia, reprogramada.
- Evidencia.
- Usuario registrador.

## Alertas mínimas

- Expediente sin validar después de N días desde recepción.
- Fecha de vencimiento cercana.
- Jornada no registrada.
- Inasistencia registrada.
- Total de jornadas completado.
- Expediente listo para documento de cierre.
- Comunicación pendiente al juzgado.

## Notificaciones

### Incumplimiento
Destinatarios:

- Controlador.
- Registrador.
- Imputado si hay correo/teléfono autorizado.

Acción:

- Registrar inasistencia.
- Generar documento/notificación.
- Enviar correo.
- Registrar evidencia de envío.

### Cumplimiento completo
Destinatarios:

- Controlador.
- Registrador.
- Imputado.
- Juzgado, si corresponde.

Acción:

- Generar documento de cumplimiento.
- Marcar expediente como `CUMPLIDO`.
- Preparar remisión a juzgado.

## Bandejas sugeridas

1. **Mis pendientes**: expedientes asignados al usuario.
2. **Por validar**: extracción lista para revisión.
3. **Observados**: inconsistencias o campos faltantes.
4. **Por vencer**: casos con vencimiento próximo.
5. **Incumplimientos**: inasistencias y retrasos.
6. **Cumplidos**: listos para cierre/documento.
7. **Remitidos**: comunicaciones enviadas al juzgado.

## Marcas de expediente

Ejemplos:

- `URGENTE`
- `DATOS_INCOMPLETOS`
- `REQUIERE_REOCR`
- `POSIBLE_DUPLICADO`
- `CON_PENAL`
- `SIN_CONSTANCIA_PENAL`
- `VENCE_PRONTO`
- `CUMPLIMIENTO_COMPLETO`

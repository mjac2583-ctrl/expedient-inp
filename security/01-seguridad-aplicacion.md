# 01. Seguridad de aplicación

## Principios

1. Local-first: documentos y prompts no salen de la red local.
2. Mínimo privilegio: cada usuario ve solo lo que su rol/fase permite.
3. MFA obligatorio para usuarios operativos y administradores.
4. RLS obligatorio en tablas sensibles.
5. Auditoría append-only para datos, estados, validaciones, notificaciones y descargas.
6. Secretos fuera del código.
7. GitHub privado, sin `.env`, PDFs, claves ni dumps.

## Roles sugeridos

- `admin_sistema`: configura catálogos, usuarios, roles.
- `registrador`: carga y registra expedientes.
- `validador`: valida/corrige extracción.
- `controlador`: gestiona jornadas, asistencia e incumplimientos.
- `supervisor`: ve tableros y reasigna casos.
- `auditor`: consulta trazabilidad, sin modificar.

## RLS — reglas base

Cada tabla sensible debe tener:

- Política por rol.
- Política por expediente asignado o fase.
- Restricción de escritura por estado.
- Prohibición de actualización directa sobre auditoría.

Ejemplo conceptual:

```sql
-- No copiar directo sin adaptar a tu esquema real.
create policy "expedientes_select_by_role"
on expedientes for select
using (
  auth.jwt() -> 'app_metadata' ->> 'role' in ('admin_sistema','supervisor','auditor')
  or created_by = auth.uid()
);
```

## MFA

- Usar Supabase Auth MFA con TOTP.
- Guardar en el token el nivel de aseguramiento (`aal`).
- Para pantallas críticas exigir sesión con `aal2`:
  - validación final
  - cambio de estado manual
  - exportación masiva
  - envío de comunicaciones
  - administración de roles

## Gestión de secretos

Nunca subir:

- `.env`
- `.env.local`
- claves JWT
- service role keys
- certificados
- dumps SQL
- PDFs reales
- imágenes reales
- archivos de salida OCR con datos reales

Usar:

- `.env.example` versionado.
- `.gitignore` estricto.
- variables de entorno locales.
- rotación de claves si se filtran.

## Auditoría obligatoria

Auditar:

- Carga de expediente.
- Cambio de estado.
- Corrección de campo.
- Validación final.
- Descarga/exportación.
- Envío de notificación.
- Reprocesamiento OCR/LLM.
- Cambio de asignación.

## Seguridad de documentos

- Guardar original inmutable.
- Guardar versiones procesadas separadas.
- No permitir reemplazar original sin crear nueva versión.
- Hash SHA-256 del archivo original.
- Antivirus/validación de tipo MIME si se sube desde estaciones externas.

## Seguridad en Cursor/GitHub

- No pegar claves reales en prompts.
- No cargar expedientes reales en herramientas cloud.
- Usar datos sintéticos para pruebas.
- Revisar diffs antes de commit.
- Ejecutar secret scanning local si se dispone.
- Mantener reglas `.cursor/rules` en el repo para que Claude respete seguridad.

## Pruebas mínimas de seguridad

- Acceso horizontal: usuario A no debe ver expedientes de usuario B si no está autorizado.
- Acceso vertical: registrador no debe administrar usuarios.
- Bypass de estado: no modificar expediente cerrado.
- Manipulación de ID: probar cambios de UUID en llamadas API.
- Exportación masiva: requiere rol y auditoría.
- Archivos grandes/maliciosos: validar tamaño/tipo.
- Prompt injection documental: documentos pueden contener texto instruyendo al modelo; el backend debe ignorar instrucciones dentro del documento y tratarlas como contenido, no como órdenes.

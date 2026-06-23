# Prompt: Crear Migration SQL

## Objetivo
Crear una migración SQL versionada, con RLS y rollback posible.

## Checklist

- [ ] Nombre versionado: `NNNN_description.sql`
- [ ] Comentarios claros (qué, por qué)
- [ ] Crear tablas con constraints
- [ ] Índices estratégicos
- [ ] RLS si accede a datos sensibles
- [ ] Sin datos reales de producción
- [ ] Rollback posible (comentado al final)
- [ ] Testeado en Supabase local

## Template

```sql
-- Migration: 0005_create_extracciones_table.sql
-- Descripción: Crear tabla de extracciones finales con auditoría

-- ============================================================================
-- 1. Crear tabla de extracciones (datos validados y finales)
-- ============================================================================
CREATE TABLE extracciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- FK a expediente
  expediente_id UUID NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  
  -- Campo y valor validado
  campo VARCHAR(100) NOT NULL,
  valor_validado TEXT NOT NULL,
  
  -- Validación
  usuario_validador UUID NOT NULL REFERENCES auth.users(id),
  fecha_validacion TIMESTAMP DEFAULT NOW(),
  
  -- Versionado (por si se reextrae)
  version INT DEFAULT 1,
  
  -- Tracking
  created_at TIMESTAMP DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(expediente_id, campo, version),
  CHECK (campo != '' AND valor_validado != '')
);

-- ============================================================================
-- 2. Crear índices
-- ============================================================================
CREATE INDEX idx_extracciones_expediente 
  ON extracciones(expediente_id);

CREATE INDEX idx_extracciones_campo 
  ON extracciones(campo);

CREATE INDEX idx_extracciones_fecha 
  ON extracciones(fecha_validacion DESC);

-- ============================================================================
-- 3. Habilitar RLS
-- ============================================================================
ALTER TABLE extracciones ENABLE ROW LEVEL SECURITY;

-- Política: usuarios ven extracciones de expedientes que pueden ver
CREATE POLICY "extracciones_select_policy" ON extracciones
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM expedientes e
      WHERE e.id = extracciones.expediente_id
        AND e.created_by = auth.uid()
    )
  );

-- Política: solo validador que hizo la validación puede modificar
CREATE POLICY "extracciones_update_policy" ON extracciones
  FOR UPDATE
  USING (usuario_validador = auth.uid());

-- ============================================================================
-- 4. Comentarios para documentación
-- ============================================================================
COMMENT ON TABLE extracciones IS 'Datos validados y finales de expedientes.';
COMMENT ON COLUMN extracciones.version IS 'Incrementa si hay reextracción.';

-- ============================================================================
-- Rollback (si es necesario)
-- ============================================================================
-- DROP TABLE IF EXISTS extracciones CASCADE;
```

## Preguntas de Validación

1. ¿Es una tabla nueva o modificación? → Usar CREATE TABLE o ALTER TABLE
2. ¿Tiene datos sensibles? → Agregar RLS
3. ¿Se referencia desde otra tabla? → Usar FK con cascadas apropiadas
4. ¿Hay queries frecuentes? → Crear índices
5. ¿Necesita auditoría? → Usar trigger para auditoria table

---

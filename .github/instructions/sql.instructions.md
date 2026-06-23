# SQL Instructions

## Stack: Supabase + PostgreSQL + RLS

### Estructura de Migrations

```
infra/supabase/
├── migrations/
│   ├── 0001_init.sql          # Schema inicial
│   ├── 0002_roles.sql         # Roles y RLS
│   ├── 0003_audit.sql         # Tabla auditoría
│   ├── 0004_indexes.sql       # Índices
│   └── 0005_functions.sql     # Funciones PL/pgSQL
├── seed/
│   ├── seed_roles.sql         # Roles iniciales
│   └── seed_test_data.sql     # Datos de prueba
└── README.md
```

### Entidades Principales

#### 1. Expedientes
```sql
CREATE TABLE expedientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero VARCHAR(50) UNIQUE NOT NULL,
  juzgado_nombre VARCHAR(255),
  estado VARCHAR(50) NOT NULL,
  imputado_id UUID REFERENCES imputados(id),
  fecha_recepcion DATE,
  fecha_resolucion DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id),
  
  INDEX idx_estado (estado),
  INDEX idx_imputado (imputado_id),
  INDEX idx_fecha (fecha_recepcion)
);
```

#### 2. Imputados
```sql
CREATE TABLE imputados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefono VARCHAR(20),
  direccion TEXT,
  document_id VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_nombre (nombre, apellido)
);
```

#### 3. Extracciones (Staging)
```sql
CREATE TABLE extracciones_staging (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id),
  campo VARCHAR(100) NOT NULL,
  valor_propuesto TEXT,
  confianza NUMERIC(3,2),
  fuente_pagina INT,
  texto_soporte TEXT,
  estado_validacion VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_expediente (expediente_id),
  INDEX idx_estado (estado_validacion)
);
```

#### 4. Extracciones (Final)
```sql
CREATE TABLE extracciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id),
  campo VARCHAR(100) NOT NULL,
  valor_validado TEXT NOT NULL,
  usuario_validador UUID REFERENCES auth.users(id),
  fecha_validacion TIMESTAMP,
  version INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_expediente (expediente_id),
  UNIQUE (expediente_id, campo, version)
);
```

#### 5. Auditoría (Append-only)
```sql
CREATE TABLE auditoria (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID NOT NULL REFERENCES auth.users(id),
  accion VARCHAR(100) NOT NULL,
  entidad VARCHAR(100) NOT NULL,
  entidad_id UUID NOT NULL,
  valor_anterior JSONB,
  valor_nuevo JSONB,
  motivo TEXT,
  timestamp TIMESTAMP DEFAULT NOW(),
  ip_address INET,
  
  INDEX idx_usuario (usuario_id),
  INDEX idx_entidad (entidad, entidad_id),
  INDEX idx_timestamp (timestamp)
);

-- Política: NUNCA permitir UPDATE o DELETE en auditoría
ALTER TABLE auditoria ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_only_insert" ON auditoria
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "audit_only_select" ON auditoria
  FOR SELECT USING (true);
```

#### 6. Jornadas
```sql
CREATE TABLE jornadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expediente_id UUID NOT NULL REFERENCES expedientes(id),
  total_jornadas INT NOT NULL,
  horas_por_jornada INT DEFAULT 10,
  total_horas INT GENERATED ALWAYS AS (total_jornadas * horas_por_jornada) STORED,
  cumplidas INT DEFAULT 0,
  inasistencias INT DEFAULT 0,
  fecha_vencimiento DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_expediente (expediente_id),
  INDEX idx_vencimiento (fecha_vencimiento)
);
```

### Reglas de Codificación SQL

1. **Nombres coherentes**
   - Tablas: plurales, snake_case (`expedientes`, `imputados`)
   - Columnas: snake_case (`fecha_recepcion`, `usuario_id`)
   - Índices: `idx_` prefix
   - Constraints: descriptivos

2. **Timestamps y tracking**
   ```sql
   created_at TIMESTAMP DEFAULT NOW(),
   updated_at TIMESTAMP DEFAULT NOW(),
   created_by UUID REFERENCES auth.users(id),
   updated_by UUID REFERENCES auth.users(id)
   ```

3. **Foreign keys con cascadas apropiadas**
   ```sql
   -- Si expediente se borra, sus extracciones también
   expediente_id UUID REFERENCES expedientes(id) ON DELETE CASCADE
   ```

4. **RLS (Row Level Security)**
   ```sql
   -- Política: usuarios ven solo expedientes que pueden procesar
   CREATE POLICY "expedientes_user_access" ON expedientes
     FOR SELECT
     USING (
       auth.uid() IN (
         SELECT user_id FROM user_roles 
         WHERE role IN ('admin', 'validador', 'registrador')
       )
     );
   
   -- Política: solo admin puede ver auditoría
   CREATE POLICY "audit_admin_only" ON auditoria
     FOR SELECT
     USING (
       EXISTS (
         SELECT 1 FROM user_roles 
         WHERE user_id = auth.uid() AND role = 'admin'
       )
     );
   ```

5. **Funciones PL/pgSQL para lógica**
   ```sql
   CREATE OR REPLACE FUNCTION log_change()
   RETURNS TRIGGER AS $$
   BEGIN
     INSERT INTO auditoria (usuario_id, accion, entidad, entidad_id, valor_nuevo)
     VALUES (auth.uid(), 'UPDATE', 'expedientes', NEW.id, row_to_json(NEW));
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;
   
   CREATE TRIGGER expedientes_audit_trigger
   AFTER UPDATE ON expedientes
   FOR EACH ROW
   EXECUTE FUNCTION log_change();
   ```

6. **Índices estratégicos**
   ```sql
   -- Queries frecuentes
   CREATE INDEX idx_expedientes_estado ON expedientes(estado);
   CREATE INDEX idx_extracciones_expediente ON extracciones(expediente_id);
   CREATE INDEX idx_auditoria_timestamp ON auditoria(timestamp DESC);
   
   -- Búsquedas de imputado
   CREATE INDEX idx_imputados_documento ON imputados(document_id);
   ```

7. **Validaciones a nivel BD**
   ```sql
   CREATE TABLE expedientes (
     ...
     estado VARCHAR(50) NOT NULL CHECK (estado IN (
       'RECIBIDO', 'EN_PROCESAMIENTO', 'EXTRACCION_COMPLETADA',
       'EN_REVISION', 'VALIDADO', 'OBSERVADO', 'EN_CUMPLIMIENTO',
       'REMITIDO_A_JUZGADO', 'INCUMPLIMIENTO', 'CUMPLIDO', 'CERRADO'
     )),
     ...
   );
   ```

### Roles y Permisos

```sql
-- Roles
CREATE ROLE admin_sistema;
CREATE ROLE registrador;
CREATE ROLE validador;
CREATE ROLE controlador;
CREATE ROLE supervisor;
CREATE ROLE auditor;

-- Grant básicos
GRANT ALL ON expedientes TO admin_sistema;
GRANT SELECT, INSERT ON expedientes TO registrador;
GRANT SELECT, UPDATE ON expedientes TO validador;
GRANT SELECT ON expedientes TO auditor;
```

### Migraciones: Buenas Prácticas

- Archivos versionados: `0001_`, `0002_`, etc.
- Comentarios claros del qué y por qué
- Rollback posible (evitar destructivo sin plan)
- Sin datos reales en seed
- Testear en local antes de producción

### Queries Comunes

```sql
-- Expedientes por validar
SELECT * FROM expedientes 
WHERE estado = 'EN_REVISION' 
ORDER BY created_at ASC;

-- Cambios de usuario en rango
SELECT * FROM auditoria 
WHERE usuario_id = $1 
  AND timestamp BETWEEN $2 AND $3
ORDER BY timestamp DESC;

-- Jornadas próximas a vencer
SELECT e.numero, j.fecha_vencimiento, j.total_horas - j.cumplidas as pendiente
FROM expedientes e
JOIN jornadas j ON e.id = j.expediente_id
WHERE j.fecha_vencimiento <= NOW() + INTERVAL '7 days'
  AND j.cumplidas < j.total_horas;
```

---

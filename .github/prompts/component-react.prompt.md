# Prompt: Crear Componente React + TypeScript

## Objetivo
Crear un componente React tipado, accesible y reutilizable con shadcn/ui.

## Checklist

- [ ] TypeScript con interfaces/types completos
- [ ] Props tipadas
- [ ] Usar shadcn/ui components
- [ ] Tailwind para estilos
- [ ] Manejo de carga y errores
- [ ] Accesibilidad (aria-labels, roles)
- [ ] Memoización si es necesario
- [ ] Documentación de props
- [ ] Tests básicos

## Template

```typescript
// components/MyComponent.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import clsx from 'clsx';

interface MyComponentProps {
  /** Descripción del prop */
  id: string;
  title: string;
  onUpdate?: (value: string) => void;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * MyComponent: Breve descripción.
 * 
 * Uso:
 * <MyComponent id="123" title="Example" onUpdate={handleUpdate} />
 */
export const MyComponent: React.FC<MyComponentProps> = ({
  id,
  title,
  onUpdate,
  loading = false,
  disabled = false,
}) => {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    try {
      setError(null);
      onUpdate?.(value);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="font-semibold">
          {title}
        </label>
      </div>

      <Input
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ingrese valor"
        disabled={disabled || loading}
        aria-describedby={error ? `${id}-error` : undefined}
      />

      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      )}

      <Button
        onClick={handleSubmit}
        disabled={disabled || loading}
        loading={loading}
      >
        {loading ? 'Procesando...' : 'Enviar'}
      </Button>
    </div>
  );
};

export default MyComponent;
```

## Preguntas de Validación

1. ¿Necesita datos del servidor? → Usar hook personalizado
2. ¿Es reutilizable? → Props flexibles, no valores hardcodeados
3. ¿Es accesible? → aria-labels, htmlFor, roles
4. ¿Tiene lógica compleja? → Extraer a hook
5. ¿Es costoso renderizar? → Considerar React.memo

---

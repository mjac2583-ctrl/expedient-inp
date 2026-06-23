# Frontend Instructions

## Stack: Next.js + React + TypeScript + Tailwind + shadcn/ui

### Estructura de Next.js App Router

```
apps/web/
├── app/
│   ├── layout.tsx          # Layout principal
│   ├── page.tsx            # Bandeja expedientes
│   ├── expedientes/
│   │   └── [id]/
│   │       └── page.tsx    # Detalle expediente
│   ├── api/                # Route handlers (opcional)
│   └── globals.css         # Estilos globales
├── components/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── expedientes/
│   │   ├── ExpedienteTable.tsx
│   │   ├── UploadZone.tsx
│   │   └── ExpedienteDetail.tsx
│   ├── extraction/
│   │   ├── FieldCard.tsx
│   │   ├── FieldEditor.tsx
│   │   └── ExtractionReview.tsx
│   ├── ui/                 # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── tabs.tsx
│   │   └── badge.tsx
│   └── icons/
│       ├── PdfIcon.tsx
│       └── ...
├── lib/
│   ├── api.ts             # Cliente API REST
│   ├── sse.ts             # Cliente SSE
│   ├── hooks.ts           # Hooks personalizados
│   ├── utils.ts           # Utilities
│   └── types.ts           # Tipos compartidos
├── types/
│   └── expediente.ts      # Tipos del dominio
├── styles/
│   └── tailwind.config.js
├── public/                 # Assets estáticos
├── package.json
└── tsconfig.json
```

### Reglas de Codificación

1. **TypeScript estricto**
   ```typescript
   // ✓ Correcto
   interface Expediente {
     id: string;
     numero: string;
     estado: ExpedienteState;
     created_at: Date;
   }
   
   // ✗ Incorrecto
   const expediente: any = {};
   ```

2. **Componentes funcionales con tipos**
   ```typescript
   interface ExpedienteDetailProps {
     id: string;
     onStateChange?: (state: ExpedienteState) => void;
   }
   
   export const ExpedienteDetail: React.FC<ExpedienteDetailProps> = ({
     id,
     onStateChange,
   }) => {
     return <div>...</div>;
   };
   ```

3. **Hooks para lógica**
   ```typescript
   // lib/hooks.ts
   export const useExpediente = (id: string) => {
     const [expediente, setExpediente] = useState<Expediente | null>(null);
     const [loading, setLoading] = useState(true);
     
     useEffect(() => {
       // Fetch
     }, [id]);
     
     return { expediente, loading };
   };
   ```

4. **API Client tipado**
   ```typescript
   // lib/api.ts
   export const api = {
     expedientes: {
       list: (filters?: Filters): Promise<Expediente[]> =>
         fetch('/api/expedientes').then(r => r.json()),
       
       detail: (id: string): Promise<Expediente> =>
         fetch(`/api/expedientes/${id}`).then(r => r.json()),
       
       upload: (file: File, imputado_id: string): Promise<UploadResponse> =>
         // multipart/form-data
     },
   };
   ```

5. **SSE para progreso**
   ```typescript
   // lib/sse.ts
   export const streamProcessing = (expediente_id: string) => {
     return new EventSource(`/api/expedientes/${expediente_id}/stream`);
   };
   
   // Uso en componente
   useEffect(() => {
     const eventSource = streamProcessing(id);
     eventSource.onmessage = (event) => {
       const data = JSON.parse(event.data);
       setProgress(data.progress);
     };
     return () => eventSource.close();
   }, [id]);
   ```

6. **Componentes UI con shadcn**
   ```typescript
   import { Button } from "@/components/ui/button";
   import { Input } from "@/components/ui/input";
   import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
   
   export const ExpedienteDetail = () => {
     return (
       <Tabs defaultValue="resumen">
         <TabsList>
           <TabsTrigger value="resumen">Resumen</TabsTrigger>
           <TabsTrigger value="extraccion">Extracción</TabsTrigger>
           <TabsTrigger value="auditoria">Auditoría</TabsTrigger>
         </TabsList>
         <TabsContent value="resumen">...</TabsContent>
       </Tabs>
     );
   };
   ```

7. **Validación y error handling**
   ```typescript
   try {
     const data = await api.expedientes.upload(file, imputadoId);
     setExpediente(data);
   } catch (error) {
     if (error instanceof Error) {
       setError(error.message);
     }
   }
   ```

8. **Tailwind + Custom Styles**
   ```typescript
   // Usar clsx para condicionales
   import clsx from "clsx";
   
   <div className={clsx(
     "p-4 rounded-lg",
     expediente.estado === 'VALIDADO' ? 'bg-green-50' : 'bg-yellow-50'
   )}>
   </div>
   ```

9. **Server Components vs Client Components**
   ```typescript
   // app/expedientes/[id]/page.tsx (Server Component)
   export default async function ExpedientePage({ params }) {
     const expediente = await api.expedientes.detail(params.id);
     return <ExpedienteDetail expediente={expediente} />;
   }
   
   // components/expedientes/ExpedienteDetail.tsx (Client Component)
   'use client';
   export const ExpedienteDetail = ({ expediente }: Props) => {
     const [editing, setEditing] = useState(false);
     return <div>...</div>;
   };
   ```

10. **Accessibilidad**
    ```typescript
    <button 
      aria-label="Cargar expediente"
      onClick={handleUpload}
    >
      Cargar
    </button>
    ```

### Layouts y Rutas

- **Bandeja**: `app/page.tsx` - Grilla expedientes con filtros
- **Detalle**: `app/expedientes/[id]/page.tsx` - Tabs: Resumen, Documentos, Extracción, Jornadas, Auditoría
- **Carga**: Formulario en componente reutilizable
- **Admin**: (Futuro) Gestión de usuarios, roles

### Testing

- Tests con Jest + React Testing Library
- NO usar snapshots
- Testear comportamiento, no implementación

### Performance

- Lazy loading de componentes pesados
- Memoización con `React.memo` solo donde hay renders innecesarios
- Code splitting automático en App Router

### Dependencias Clave

```
next==14.x
react==18.x
typescript==5.x
tailwindcss==3.x
shadcn-ui (componentes individuales)
clsx==2.x
```

---

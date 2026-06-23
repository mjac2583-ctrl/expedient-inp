# Python Backend Instructions

## Stack: FastAPI + Pydantic + SQLAlchemy

### Estructura de FastAPI

```
apps/api/
├── main.py                 # Entry point
├── core/
│   ├── config.py          # Configuración centralizada
│   ├── security.py        # Auth, JWT, MFA
│   └── logging.py         # Logging seguro (sin PII)
├── routers/
│   ├── expedientes.py     # CRUD expedientes
│   ├── documents.py       # Carga y procesamiento
│   ├── extraction.py      # OCR + LLM
│   ├── audit.py           # Auditoría
│   └── health.py          # Health check
├── services/
│   ├── document_service.py    # Gestión de documentos
│   ├── ocr_service.py         # Tesseract OCR
│   ├── llm_service.py         # Ollama JSON Schema
│   ├── extraction_service.py  # Orquestación
│   └── audit_service.py       # Append-only audit
├── repositories/
│   ├── expediente_repo.py
│   ├── extraction_repo.py
│   └── audit_repo.py
├── models/
│   └── schemas.py         # Pydantic schemas
├── requirements.txt
└── .env.example
```

### Reglas de Codificación

1. **Type hints en todo**
   ```python
   def process_expediente(expediente_id: str, user_id: str) -> ExtractionResult:
       pass
   ```

2. **Validación Pydantic**
   ```python
   from pydantic import BaseModel, Field, validator
   
   class ExtractionSchema(BaseModel):
       number: str = Field(..., min_length=1)
       confidence: float = Field(..., ge=0.0, le=1.0)
       source_page: int
   ```

3. **Manejo de errores sin PII**
   ```python
   logger.error(f"Failed to process document: {str(e)}")  # ✓ Seguro
   logger.error(f"Failed to process: {user.email}: {e}")  # ✗ NO
   ```

4. **Config centralizada**
   ```python
   # core/config.py
   from pydantic_settings import BaseSettings
   
   class Settings(BaseSettings):
       fastapi_env: str = "local"
       supabase_url: str
       ollama_url: str
       tesseract_path: str
       
       class Config:
           env_file = ".env.local"
   
   settings = Settings()
   ```

5. **Servicios vs Repositories**
   - **Service**: Lógica de negocio (OCR, LLM, validación, reglas)
   - **Repository**: Acceso a BD, queries

6. **OCR Service - Patrón correcto**
   ```python
   class OCRService:
       async def process_pdf(self, file_path: str) -> List[PageOCR]:
           # Tesseract por página, NO regex
           # Retornar: text_raw, confidence, metadata
           pass
   ```

7. **LLM Service - JSON Schema estricto**
   ```python
   class LLMService:
       async def extract_fields(self, ocr_text: str, schema: Dict) -> ExtractionResult:
           # Ollama con JSON Schema
           # Validar con Pydantic
           # Si falla: guardar error, permitir reintento
           pass
   ```

8. **Audit Service - Append-only**
   ```python
   class AuditService:
       async def log_change(
           self,
           user_id: str,
           action: str,
           entity: str,
           old_value: Any,
           new_value: Any,
           reason: str
       ) -> None:
           # Insertar, NUNCA actualizar o borrar
           # Timestamp automático
           pass
   ```

9. **Endpoints RESTful**
   ```python
   @router.post("/expedientes/upload")
   async def upload_expediente(
       file: UploadFile,
       current_user: User = Depends(get_current_user)
   ) -> ExpedienteResponse:
       pass
   
   @router.get("/expedientes/{id}/stream")
   async def stream_processing(id: str):
       # Server-Sent Events para progreso
       pass
   ```

10. **Dependencias para auth**
    ```python
    async def get_current_user(token: str = Depends(oauth2_scheme)) -> User:
        pass
    ```

### Validación y Errores

- Usar `HTTPException` con códigos HTTP correctos
- Validar entrada CON Pydantic
- No exponer detalles internos en respuestas
- Registrar errors de forma segura

### Testing

- Tests unitarios para servicios
- Tests de integración para endpoints (usar test db)
- NO mockear BD; usar Supabase local

### Dependencias Clave

```
fastapi==0.104.x
pydantic==2.x
pydantic-settings==2.x
supabase==2.x
pytesseract==0.3.x
requests==2.x
sqlalchemy==2.x
python-multipart==0.x
python-dotenv==1.x
```

---

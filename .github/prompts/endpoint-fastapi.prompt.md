# Prompt: Implementar Nuevo Endpoint FastAPI

## Objetivo
Implementar un nuevo endpoint RESTful en FastAPI con validación, error handling y auditoría.

## Checklist

- [ ] Definir Pydantic schema para request/response
- [ ] Crear router en `routers/` con path y métodos HTTP
- [ ] Implementar lógica en `services/`
- [ ] Agregar queries en `repositories/`
- [ ] Type hints en todo el código
- [ ] Manejo de errores sin exponer PII
- [ ] Auditar cambios críticos
- [ ] Documentar con docstring
- [ ] Agregar tests
- [ ] Testear localmente en http://localhost:8000/docs

## Template

```python
# routers/new_feature.py
from fastapi import APIRouter, Depends, HTTPException
from models.schemas import RequestSchema, ResponseSchema
from services import new_service
from core.security import get_current_user

router = APIRouter(prefix="/api/feature", tags=["feature"])

@router.post("/action", response_model=ResponseSchema)
async def action(
    request: RequestSchema,
    current_user: User = Depends(get_current_user)
) -> ResponseSchema:
    """Describa qué hace este endpoint."""
    try:
        result = await new_service.perform_action(request, current_user)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")  # Sin PII
        raise HTTPException(status_code=500, detail="Internal error")
```

## Preguntas de Validación

1. ¿Necesita auth? → Agregar `Depends(get_current_user)`
2. ¿Modifica datos? → Agregar auditoría
3. ¿Accede a datos sensibles? → RLS en SQL
4. ¿Tiene parámetros? → Validar con Pydantic
5. ¿Puede fallar? → Manejo de errores explícito

---

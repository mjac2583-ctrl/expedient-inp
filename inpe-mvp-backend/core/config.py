# core/config.py
import os
from dotenv import load_dotenv
from pydantic import BaseModel

load_dotenv()


class Settings(BaseModel):
    # LLM Provider switch
    llm_provider: str = os.getenv("LLM_PROVIDER", "cerebras").lower()

    # Cerebras
    cerebras_api_key: str = os.getenv("CEREBRAS_API_KEY", "")
    cerebras_model: str = os.getenv("CEREBRAS_MODEL", "gpt-oss-120b")

    # Ollama
    ollama_host: str = os.getenv("OLLAMA_HOST", "http://localhost:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "qwen2.5:32b")

    # OpenRouter
    openrouter_api_key: str = os.getenv("OPENROUTER_API_KEY", "")
    openrouter_model: str = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")

    # Azure OpenAI
    azure_openai_endpoint: str = os.getenv("AZURE_OPENAI_ENDPOINT", "")
    azure_openai_key: str = os.getenv("AZURE_OPENAI_KEY", "")
    azure_openai_deployment: str = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-4o")
    azure_openai_api_version: str = os.getenv("AZURE_OPENAI_API_VERSION", "2024-10-21")

    # Tesseract
    tesseract_cmd: str = os.getenv("TESSERACT_CMD", "tesseract")
    tesseract_lang: str = os.getenv("TESSERACT_LANG", "spa")

    # OCR
    ocr_dpi: int = int(os.getenv("OCR_DPI", "300"))
    digital_threshold_chars: int = int(os.getenv("DIGITAL_THRESHOLD_CHARS", "50"))

    # App
    app_port: int = int(os.getenv("APP_PORT", "8000"))
    app_debug: bool = os.getenv("APP_DEBUG", "false").lower() == "true"
    log_level: str = os.getenv("LOG_LEVEL", "INFO")
    frontend_url: str = os.getenv("FRONTEND_URL", "http://localhost:3000")
    max_pdf_size_mb: int = int(os.getenv("MAX_PDF_SIZE_MB", "50"))


settings = Settings()


def validate_settings():
    """Valida que las configs necesarias estén presentes según el provider elegido."""
    errors = []

    # Validar Tesseract
    if not os.path.exists(settings.tesseract_cmd):
        errors.append(f"TESSERACT_CMD no existe: {settings.tesseract_cmd}")

    # Validar provider específico
    p = settings.llm_provider
    if p == "cerebras":
        if not settings.cerebras_api_key:
            errors.append("CEREBRAS_API_KEY requerida para provider 'cerebras'")
    elif p == "ollama":
        # Ollama local no requiere key, solo que esté corriendo
        pass
    elif p == "openrouter":
        if not settings.openrouter_api_key:
            errors.append("OPENROUTER_API_KEY requerida para provider 'openrouter'")
    elif p == "azure_openai":
        if not settings.azure_openai_endpoint or not settings.azure_openai_key:
            errors.append("AZURE_OPENAI_ENDPOINT y AZURE_OPENAI_KEY requeridos")
    else:
        errors.append(f"LLM_PROVIDER '{p}' no soportado. Opciones: cerebras, ollama, openrouter, azure_openai")

    if errors:
        raise RuntimeError("Config inválida:\n - " + "\n - ".join(errors))
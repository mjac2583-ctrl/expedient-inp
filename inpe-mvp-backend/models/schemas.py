# models/schemas.py
from typing import Optional, Literal
from pydantic import BaseModel, Field


class PaginaInfo(BaseModel):
    numero: int
    texto: str
    caracteres: int
    metodo: Literal["pymupdf", "tesseract"]
    tiempo_ms: int
    tipo_hoja: Optional[str] = None
    descripcion: Optional[str] = None


class ExpedienteExtraido(BaseModel):
    numero_expediente: Optional[str] = None
    nombre_juzgado: Optional[str] = None
    imputado_nombres: Optional[str] = None
    imputado_apellido_paterno: Optional[str] = None
    imputado_apellido_materno: Optional[str] = None
    imputado_dni: Optional[str] = None
    imputado_telefono: Optional[str] = None
    imputado_direccion: Optional[str] = None
    denunciante: Optional[str] = None
    vinculo_con_denunciante: Optional[str] = None
    articulo_codigo: Optional[str] = None
    articulo_descripcion: Optional[str] = None
    tipo_infraccion: Optional[Literal["DELITO", "FALTA"]] = None
    jornadas_totales: Optional[int] = None
    juez_ejecutor: Optional[str] = None
    paso_por_penal: Optional[bool] = None
    fecha_recepcion_inpe: Optional[str] = None
    fecha_resolucion_consentida: Optional[str] = None
    resumen_corto: Optional[str] = None
    confianza_global: float = 0.0
    paginas_origen: dict[str, int] = Field(default_factory=dict)


class StatsProcessing(BaseModel):
    total_paginas: int
    paginas_digitales: int
    paginas_escaneadas: int
    metodo_predominante: Literal["DIGITAL", "ESCANEADO", "MIXTO"]
    tiempo_total_ms: int
    tokens_usados: int
    proveedor_llm: str
    modelo_llm: str


class ProcesarResponse(BaseModel):
    success: bool
    datos: ExpedienteExtraido
    paginas: list[PaginaInfo]
    stats: StatsProcessing
    error: Optional[str] = None
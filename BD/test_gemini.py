from cerebras.cloud.sdk import Cerebras
import sys, json

API_KEY = "csk-cn26vhpvhfnpn8dmhrj2jvp4ymcct64rxh9xhvk6cjtw4w8x"  # tu key

try:
    print("🔌 Conectando a Cerebras...")
    client = Cerebras(api_key=API_KEY)
    print("✅ Cliente creado\n")

    # Test 1: respuesta simple
    print("🤖 Test 1: Saludo simple con GPT-OSS 120B...")
    response = client.chat.completions.create(
        model="gpt-oss-120b",
        messages=[
            {"role": "system", "content": "Eres un asistente que responde SOLO en JSON válido."},
            {"role": "user", "content": "Devuelve un JSON con {\"saludo\":\"hola\",\"funciona\":true,\"modelo\":\"gpt-oss-120b\"}"}
        ],
        response_format={"type": "json_object"},
        temperature=0,
        max_tokens=200
    )
    print("✅ Respuesta:")
    print(response.choices[0].message.content)
    print(f"📊 Tokens: {response.usage.total_tokens}\n")

    # Test 2: extracción real de expediente INPE
    print("=" * 60)
    print("🔍 Test 2: Extracción de expediente real...")
    print("=" * 60)
    
    PROMPT_SISTEMA = """Eres un extractor experto de datos de expedientes judiciales peruanos del INPE.
Del siguiente texto extrae los datos en JSON estricto. Si un dato no aparece explícitamente, déjalo en null.
NUNCA inventes datos.

Estructura JSON requerida:
{
  "numero_expediente": "string o null",
  "nombre_juzgado": "string o null",
  "imputado_nombres": "string o null",
  "imputado_apellido_paterno": "string o null",
  "imputado_apellido_materno": "string o null",
  "imputado_dni": "string de 8 dígitos o null",
  "denunciante": "string o null",
  "vinculo_con_denunciante": "string o null",
  "articulo_codigo": "string o null",
  "articulo_descripcion": "string o null",
  "tipo_infraccion": "DELITO o FALTA o null",
  "jornadas_totales": "número o null",
  "juez_ejecutor": "string o null",
  "paso_por_penal": "true/false o null",
  "fecha_recepcion_inpe": "YYYY-MM-DD o null",
  "fecha_resolucion_consentida": "YYYY-MM-DD o null",
  "confianza_global": "número entre 0 y 1"
}"""

    TEXTO_EXPEDIENTE = """
EXPEDIENTE N° 2024-00123-0-1801-JR-PE-15
JUZGADO DE PAZ LETRADO DE LIMA NORTE

Imputado: JUAN CARLOS PEREZ GARCIA
DNI: 45678912
Por infracción al Artículo 122 del Código Penal - Lesiones Leves (DELITO)

Denunciante: MARIA LUCIA TORRES SANCHEZ
Vínculo: Ex pareja sentimental

Condena: 80 jornadas de prestación de servicios a la comunidad

Juez Ejecutor: Dr. ROBERTO MENDOZA ALVA
Fecha de Recepción INPE: 15/03/2024
Fecha de Resolución Consentida: 28/02/2024

Constancia: El imputado pasó por el establecimiento penitenciario de Lurigancho.
"""

    response = client.chat.completions.create(
        model="gpt-oss-120b",
        messages=[
            {"role": "system", "content": PROMPT_SISTEMA},
            {"role": "user", "content": TEXTO_EXPEDIENTE}
        ],
        response_format={"type": "json_object"},
        temperature=0,
        max_tokens=1500
    )
    
    datos = json.loads(response.choices[0].message.content)
    print("\n✅ Datos extraídos:")
    print(json.dumps(datos, indent=2, ensure_ascii=False))
    print(f"\n📊 Tokens usados: {response.usage.total_tokens}")

except Exception as e:
    print(f"❌ Error: {type(e).__name__}")
    print(f"Mensaje: {e}")
    sys.exit(1)
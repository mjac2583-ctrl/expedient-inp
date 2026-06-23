from supabase import create_client
import sys

SUPABASE_URL = "https://zuqtxmrdwhlzcupaikxe.supabase.co"

# 👇 Usa la legacy anon key (JWT que empieza con eyJ...)
SUPABASE_KEY = "sb_publishable_J6G1IZcj3-pukv0YPTjMpw_LgmykWpJ"  # ← pégala completa

try:
    print("🔌 Conectando a Supabase...")
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    print("✅ Cliente creado\n")

    print("📝 Insertando registro...")
    r = supabase.table("prueba_conexion").insert({
        "mensaje": "Hola desde Pacífico - test OCR"
    }).execute()
    print("✅ Insert OK:", r.data, "\n")

    print("📖 Leyendo registros...")
    r = supabase.table("prueba_conexion").select("*").execute()
    print("✅ Select OK:")
    for row in r.data:
        print(f"   • ID {row['id']}: {row['mensaje']}")

except Exception as e:
    print("❌ Error:", type(e).__name__)
    print("Mensaje:", str(e))
    sys.exit(1)
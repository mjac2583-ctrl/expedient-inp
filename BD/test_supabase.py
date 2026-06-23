from cerebras.cloud.sdk import Cerebras

client = Cerebras(api_key="csk-cn26vhpvhfnpn8dmhrj2jvp4ymcct64rxh9xhvk6cjtw4w8x")

print("📋 Modelos disponibles en tu cuenta:")
models = client.models.list()
for m in models.data:
    print(f"   • {m.id}")
  

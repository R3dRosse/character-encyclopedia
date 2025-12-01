# backend/test_connection.py
from sqlalchemy import create_engine, text
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
print(f"🔍 URL de base de datos: {DATABASE_URL}")

try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as connection:
        # Probar conexión básica
        result = connection.execute(text("SELECT version();"))
        version = result.fetchone()[0]
        print(f"✅ ¡Conexión exitosa a PostgreSQL!")
        print(f"📋 Versión: {version}")
        
except Exception as e:
    print(f"❌ Error de conexión: {e}")
    print("\n🔧 Posibles soluciones:")
    print("1. Verifica que PostgreSQL esté instalado")
    print("2. Verifica que el servicio PostgreSQL esté ejecutándose")
    print("3. Verifica la contraseña en el archivo .env")
    print("4. Verifica que la base de datos exista")
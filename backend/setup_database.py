# setup_database.py
from sqlalchemy import create_engine, text

def setup_database():
    # URL para conectarse a la base de datos por defecto 'postgres'
    default_url = "postgresql://postgres:8561@localhost:5432/postgres"
    
    try:
        print("🔍 Conectando a PostgreSQL...")
        engine = create_engine(default_url)
        
        with engine.connect() as conn:
            print("✅ Conectado a PostgreSQL!")
            
            # Verificar si la base de datos ya existe
            result = conn.execute(text("SELECT 1 FROM pg_database WHERE datname = 'character_archive'"))
            exists = result.scalar()
            
            if exists:
                print("✅ La base de datos 'character_archive' ya existe")
            else:
                # Crear la base de datos
                conn.execute(text("COMMIT"))  # Necesario para CREATE DATABASE
                conn.execute(text("CREATE DATABASE character_archive"))
                print("✅ Base de datos 'character_archive' creada exitosamente!")
                
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    setup_database()
# backend/create_tables.py
import sys
import os

# Añadir la carpeta app al path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine
from app.models import FieldHistory

print("Creando solo la tabla field_history...")
print("Verificando si la tabla ya existe...")

try:
    # Solo crea la tabla FieldHistory si no existe
    FieldHistory.__table__.create(bind=engine, checkfirst=True)
    print(" Tabla field_history creada exitosamente (o ya existía)")
    
    # Verificar que se creó
    from sqlalchemy import inspect
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"Tablas en la base de datos: {tables}")
    
except Exception as e:
    print(f" Error: {e}")
    print(" La tabla probablemente ya existe. Esto es normal.")
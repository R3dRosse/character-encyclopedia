from app.database import engine
from app import models

print('🗑️  Eliminando tablas existentes...')
models.Base.metadata.drop_all(bind=engine)

print('🔄 Creando nuevas tablas con columna position...')
models.Base.metadata.create_all(bind=engine)

print('✅ Base de datos actualizada exitosamente!')
print('✅ Columna position agregada a la tabla tabs')

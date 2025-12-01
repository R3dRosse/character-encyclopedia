from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from sqlalchemy import func, distinct

from .. import models, schemas
from ..database import get_db


router = APIRouter(prefix="/api/characters", tags=["characters"])

# Función auxiliar para registrar nombres de campo en el historial
def register_field_history(tab_id: int, field_name: str, db: Session):
    """Registra un nombre de campo en el historial de la tab si no existe"""
    if not field_name or not tab_id:
        return
    
    # Verificar si ya existe el nombre en esta tab
    existing = db.query(models.FieldHistory).filter(
        models.FieldHistory.tab_id == tab_id,
        models.FieldHistory.field_name == field_name
    ).first()
    
    if not existing:
        db_field_history = models.FieldHistory(
            tab_id=tab_id,
            field_name=field_name
        )
        db.add(db_field_history)
        print(f"📝 Registered field name in history: '{field_name}' for tab {tab_id}")

@router.post("/", response_model=schemas.Character)
def create_character(character: schemas.CharacterCreate, db: Session = Depends(get_db)):
    # Primero creamos el character básico
    db_character = models.Character(
        name=character.name,
        stars=character.stars,
        gender=character.gender,
        age=character.age,
        likes=character.likes,
        dislikes=character.dislikes,
        more=character.more,
        position=character.position,
        tab_id=character.tab_id
    )
    
    db.add(db_character)
    db.commit()
    db.refresh(db_character)
    
    # Agregar imágenes si existen
    for image_data in character.images:
        db_image = models.CharacterImage(
            character_id=db_character.id,
            **image_data.dict()
        )
        db.add(db_image)
    
    # Agregar campos personalizados si existen
    for field_data in character.fields:
        db_field = models.CharacterField(
            character_id=db_character.id,
            **field_data.dict()
        )
        db.add(db_field)
        
        # Registrar el nombre del campo en el historial de la tab
        register_field_history(character.tab_id, field_data.field_name, db)
    
    db.commit()
    db.refresh(db_character)
    return db_character

@router.get("/", response_model=List[schemas.Character])
def read_characters(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    characters = db.query(models.Character).offset(skip).limit(limit).all()
    return characters

@router.get("/{character_id}", response_model=schemas.Character)
def read_character(character_id: int, db: Session = Depends(get_db)):
    character = db.query(models.Character).filter(models.Character.id == character_id).first()
    if character is None:
        raise HTTPException(status_code=404, detail="Character not found")
    return character

@router.put("/{character_id}", response_model=schemas.Character)
def update_character(character_id: int, character_data: Dict[str, Any], db: Session = Depends(get_db)):
    print(f" UPDATE CHARACTER CALLED - ID: {character_id}")
    print(f" DATA RECEIVED - Keys: {list(character_data.keys())}")
    
    # Debug específico para custom fields
    if 'fields' in character_data:
        print(f" CUSTOM FIELDS RECEIVED: {character_data['fields']}")
        print(f" NUMBER OF CUSTOM FIELDS: {len(character_data['fields'])}")
    else:
        print(" NO CUSTOM FIELDS IN REQUEST DATA")
    
    # Debug para imágenes
    if 'images' in character_data:
        print(f" IMAGES RECEIVED: {len(character_data['images'])} images")
    else:
        print(" NO IMAGES IN REQUEST DATA")
    
    db_character = db.query(models.Character).filter(models.Character.id == character_id).first()
    if db_character is None:
        raise HTTPException(status_code=404, detail="Character not found")
    
    try:
        # Actualizar campos del character
        update_fields = ['name', 'stars', 'gender', 'age', 'likes', 'dislikes', 'more', 'position', 'tab_id']
        for field in update_fields:
            if field in character_data:
                setattr(db_character, field, character_data[field])
                print(f" Updated {field}: {character_data[field]}")
        
        # Actualizar imágenes (eliminar y recrear)
        db.query(models.CharacterImage).filter(models.CharacterImage.character_id == character_id).delete()
        if 'images' in character_data and character_data['images']:
            print(f" Processing {len(character_data['images'])} images")
            for image_data in character_data['images']:
                db_image = models.CharacterImage(
                    character_id=character_id,
                    image_url=image_data.get('image_url'),
                    image_order=image_data.get('image_order', 0),
                    is_main=image_data.get('is_main', False)
                )
                db.add(db_image)
                print(f" Added image: {image_data.get('image_url')}")
        else:
            print("No images to process")
        
        # Actualizar campos personalizados y registrar en historial
        db.query(models.CharacterField).filter(models.CharacterField.character_id == character_id).delete()
        if 'fields' in character_data and character_data['fields']:
            print(f" Processing {len(character_data['fields'])} custom fields")
            for field_data in character_data['fields']:
                db_field = models.CharacterField(
                    character_id=character_id,
                    field_name=field_data.get('field_name'),
                    field_value=field_data.get('field_value', ''),
                    field_order=field_data.get('field_order', 0),
                    is_visible=field_data.get('is_visible', True)
                )
                db.add(db_field)
                
                # Registrar el nombre del campo en el historial de la tab
                tab_id = character_data.get('tab_id', db_character.tab_id)
                if tab_id and field_data.get('field_name'):
                    register_field_history(tab_id, field_data.get('field_name'), db)
                
                print(f" Added field: '{field_data.get('field_name')}' = '{field_data.get('field_value')}'")
        else:
            print("No custom fields to process")
        
        db.commit()
        db.refresh(db_character)
        print(f"CHARACTER UPDATED SUCCESSFULLY: {db_character.name}")
        return db_character
        
    except Exception as e:
        db.rollback()
        print(f" ERROR UPDATING CHARACTER: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{character_id}")
def delete_character(character_id: int, db: Session = Depends(get_db)):
    character = db.query(models.Character).filter(models.Character.id == character_id).first()
    if character is None:
        raise HTTPException(status_code=404, detail="Character not found")
    
    db.delete(character)
    db.commit()
    return {"message": "Character deleted successfully"}

# Endpoint adicional para obtener sugerencias de nombres de campos
@router.get("/field-suggestions/{tab_id}")
def get_field_suggestions(tab_id: int, query: str = "", db: Session = Depends(get_db)):
    """
    Obtiene nombres de campos sugeridos para una tab específica
    Útil para el autocompletado en el frontend
    """
    try:
        # Buscar nombres que coincidan con la query
        field_query = db.query(
            distinct(models.FieldHistory.field_name)
        ).filter(
            models.FieldHistory.tab_id == tab_id
        )
        
        if query:
            field_query = field_query.filter(
                models.FieldHistory.field_name.ilike(f"%{query}%")
            )
        
        field_names = field_query.order_by(
            models.FieldHistory.field_name
        ).limit(20).all()
        
        return [name[0] for name in field_names]
    
    except Exception as e:
        print(f"Error getting field suggestions: {str(e)}")
        return []
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from sqlalchemy import func, distinct

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/field-history", tags=["field-history"])

@router.post("/", response_model=schemas.FieldHistory)
def create_field_history(field_history: schemas.FieldHistoryCreate, db: Session = Depends(get_db)):
    # Verificar si ya existe el nombre en esta tab
    existing = db.query(models.FieldHistory).filter(
        models.FieldHistory.tab_id == field_history.tab_id,
        models.FieldHistory.field_name == field_history.field_name
    ).first()
    
    if existing:
        return existing
    
    db_field_history = models.FieldHistory(**field_history.dict())
    db.add(db_field_history)
    db.commit()
    db.refresh(db_field_history)
    return db_field_history

@router.get("/tab/{tab_id}", response_model=List[str])
def get_field_names_by_tab(tab_id: int, db: Session = Depends(get_db)):
    # Obtener nombres únicos de campos para esta tab
    field_names = db.query(
        distinct(models.FieldHistory.field_name)
    ).filter(
        models.FieldHistory.tab_id == tab_id
    ).order_by(
        models.FieldHistory.field_name
    ).all()
    
    return [name[0] for name in field_names]

@router.get("/search/{tab_id}")
def search_field_names(tab_id: int, query: str = "", db: Session = Depends(get_db)):
    # Buscar nombres que coincidan con la query
    field_names = db.query(
        distinct(models.FieldHistory.field_name)
    ).filter(
        models.FieldHistory.tab_id == tab_id,
        models.FieldHistory.field_name.ilike(f"%{query}%")
    ).order_by(
        models.FieldHistory.field_name
    ).limit(10).all()
    
    return [name[0] for name in field_names]

@router.delete("/{field_history_id}")
def delete_field_history(field_history_id: int, db: Session = Depends(get_db)):
    field_history = db.query(models.FieldHistory).filter(models.FieldHistory.id == field_history_id).first()
    if field_history is None:
        raise HTTPException(status_code=404, detail="Field history not found")
    
    db.delete(field_history)
    db.commit()
    return {"message": "Field history deleted successfully"}
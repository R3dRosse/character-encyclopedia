from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/tabs", tags=["tabs"])

@router.post("/", response_model=schemas.Tab)
def create_tab(tab: schemas.TabCreate, db: Session = Depends(get_db)):
    # If no position specified, add to end
    if tab.position is None:
        max_position = db.query(func.max(models.Tab.position)).scalar() or -1
        tab.position = max_position + 1
    
    db_tab = models.Tab(**tab.dict())
    db.add(db_tab)
    db.commit()
    db.refresh(db_tab)
    return db_tab

@router.get("/", response_model=List[schemas.Tab])
def read_tabs(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    tabs = db.query(models.Tab).order_by(models.Tab.position).offset(skip).limit(limit).all()
    return tabs

@router.put("/{tab_id}", response_model=schemas.Tab)
def update_tab(tab_id: int, tab: schemas.TabCreate, db: Session = Depends(get_db)):
    db_tab = db.query(models.Tab).filter(models.Tab.id == tab_id).first()
    if db_tab is None:
        raise HTTPException(status_code=404, detail="Tab not found")
    
    # If position changed, handle reordering
    if tab.position != db_tab.position:
        # Implementation for reordering would go here
        # For now, just update the position
        pass
    
    for key, value in tab.dict().items():
        setattr(db_tab, key, value)
    
    db.commit()
    db.refresh(db_tab)
    return db_tab

@router.delete("/{tab_id}")
def delete_tab(tab_id: int, db: Session = Depends(get_db)):
    tab = db.query(models.Tab).filter(models.Tab.id == tab_id).first()
    if tab is None:
        raise HTTPException(status_code=404, detail="Tab not found")
    
    db.delete(tab)
    db.commit()
    return {"message": "Tab deleted successfully"} 

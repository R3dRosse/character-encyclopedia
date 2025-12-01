from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class CharacterImageBase(BaseModel):
    image_url: str
    image_order: int = 0
    is_main: bool = False

class CharacterImageCreate(CharacterImageBase):
    pass

class CharacterImage(CharacterImageBase):
    id: int
    character_id: int
    
    class Config:
        orm_mode = True

class CharacterFieldBase(BaseModel):
    field_name: str
    field_value: Optional[str] = None
    field_order: int = 0
    is_visible: bool = True

class CharacterFieldCreate(CharacterFieldBase):
    pass

class CharacterField(CharacterFieldBase):
    id: int
    character_id: int
    
    class Config:
        orm_mode = True

class FieldHistoryBase(BaseModel):
    field_name: str

class FieldHistoryCreate(FieldHistoryBase):
    tab_id: int

class FieldHistory(FieldHistoryBase):
    id: int
    tab_id: int
    created_at: datetime
    
    class Config:
        orm_mode = True

class CharacterBase(BaseModel):
    name: str
    stars: int = 1
    gender: Optional[str] = None
    age: Optional[str] = None
    likes: Optional[str] = None
    dislikes: Optional[str] = None
    more: Optional[str] = None
    position: int = 0
    tab_id: int  

class CharacterCreate(CharacterBase):
    images: List[CharacterImageCreate] = []
    fields: List[CharacterFieldCreate] = []

class Character(CharacterBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    images: List[CharacterImage] = []
    fields: List[CharacterField] = []
    
    class Config:
        orm_mode = True

class TabBase(BaseModel):
    name: str
    color: str = "#000000"
    position: int = 0

class TabCreate(TabBase):
    pass

class Tab(TabBase):
    id: int
    created_at: datetime
    characters: List[Character] = []
    field_histories: List[FieldHistory] = []
    
    class Config:
        orm_mode = True 
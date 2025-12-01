from .database import Base
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

class Tab(Base):
    __tablename__ = "tabs"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    color = Column(String(7), default="#000000")
    position = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    characters = relationship("Character", back_populates="tab", cascade="all, delete-orphan")
    field_histories = relationship("FieldHistory", back_populates="tab", cascade="all, delete-orphan")  # Añade esta línea

class FieldHistory(Base):
    __tablename__ = "field_history"
    
    id = Column(Integer, primary_key=True, index=True)
    tab_id = Column(Integer, ForeignKey("tabs.id"))
    field_name = Column(String(100), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    tab = relationship("Tab", back_populates="field_histories")

class Character(Base):
    __tablename__ = "characters"
    
    id = Column(Integer, primary_key=True, index=True)
    tab_id = Column(Integer, ForeignKey("tabs.id"))
    position = Column(Integer, default=0)
    
    name = Column(String(100), nullable=False)
    stars = Column(Integer, default=1)
    gender = Column(String(50), nullable=True)
    age = Column(String(50), nullable=True)
    likes = Column(Text, nullable=True)
    dislikes = Column(Text, nullable=True)
    more = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    tab = relationship("Tab", back_populates="characters")
    images = relationship("CharacterImage", back_populates="character", cascade="all, delete-orphan")
    fields = relationship("CharacterField", back_populates="character", cascade="all, delete-orphan")

class CharacterImage(Base):
    __tablename__ = "character_images"
    
    id = Column(Integer, primary_key=True, index=True)
    character_id = Column(Integer, ForeignKey("characters.id"))
    image_url = Column(Text, nullable=False)
    image_order = Column(Integer, default=0)
    is_main = Column(Boolean, default=False)
    
    character = relationship("Character", back_populates="images")

class CharacterField(Base):
    __tablename__ = "character_fields"
    
    id = Column(Integer, primary_key=True, index=True)
    character_id = Column(Integer, ForeignKey("characters.id"))
    field_name = Column(String(100), nullable=False)
    field_value = Column(Text, nullable=True)
    field_order = Column(Integer, default=0)
    is_visible = Column(Boolean, default=True)
    
    character = relationship("Character", back_populates="fields")
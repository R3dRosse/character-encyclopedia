from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import tabs, characters, field_history
from .database import engine
from . import models
from .routers import tabs, characters

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Character Encyclopedia API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(tabs.router)
app.include_router(characters.router)
app.include_router(field_history.router) 

@app.get("/")
def read_root():
    return {"message": "Character Encyclopedia API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}


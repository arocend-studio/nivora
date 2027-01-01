from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import auth, planning, wealth, workspace
from app.config import CORS_ORIGINS
from app.database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Nivora API", version="0.5.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"service": "Nivora API", "status": "ok"}

@app.get("/api/health")
def health():
    return {"status": "ok"}

app.include_router(auth.router, prefix="/api/v1")
app.include_router(workspace.router, prefix="/api/v1")
app.include_router(planning.router, prefix="/api/v1")
app.include_router(wealth.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api")
app.include_router(workspace.router, prefix="/api")
app.include_router(planning.router, prefix="/api")
app.include_router(wealth.router, prefix="/api")

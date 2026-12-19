from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings

print("--- LOADING ROUTERS ---", flush=True)

# Import API Routers
from api.docs import router as docs_router
from api.chat import router as chat_router
from api.health import router as health_router

print("--- ROUTERS LOADED ---", flush=True)

import sys

app = FastAPI(
    title="LexAI Backend API",
    description="Backend services for Legal & Compliance RAG application",
    version="1.0.0"
)

print("--- INITIALIZING LEXAI BACKEND ---", flush=True)

# CORS configuration to allow connections from Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000", "*"],  # Permissive for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
@app.get("/")
def root_check():
    return {"status": "ok", "service": "LexAI Backend"}

app.include_router(health_router, prefix="/api/health", tags=["Health"])
app.include_router(docs_router, prefix="/api/documents", tags=["Documents"])
app.include_router(chat_router, prefix="/api/chat", tags=["Chat"])

print("--- LEXAI BACKEND INITIALIZED AND ROUTERS REGISTERED ---", flush=True)

if __name__ == "__main__":
    import uvicorn
    # Start the server properly for local development
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)

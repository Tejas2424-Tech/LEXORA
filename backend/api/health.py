from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def health_check():
    """
    Simpler health check to verify the API is running and accessible.
    """
    return {"status": "ok", "message": "LexAI Backend API is up and running."}

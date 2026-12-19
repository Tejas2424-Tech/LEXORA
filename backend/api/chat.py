import json
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sse_starlette.sse import EventSourceResponse

from services.rag_service import RAGService

router = APIRouter()
logger = logging.getLogger(__name__)

def get_rag_service():
    return RAGService.get_instance()

class ChatRequest(BaseModel):
    query: str

@router.post("/query")
async def stream_chat_response(request: ChatRequest):
    """
    Takes a query, retrieves context from vector DB, and streams back the LLM response
    using Server-Sent Events (SSE).
    """
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")
        
    try:
        from fastapi.responses import StreamingResponse
        rag_service = get_rag_service()
        
        async def generator():
            try:
                # stream_query already yields correct SSE format `data: {...}\n\n`
                async for sse_message in rag_service.stream_query(request.query):
                    yield sse_message
            except Exception:
                logger.exception("Chat response stream failed")
                error_payload = {
                    "type": "error",
                    "message": "The chat service could not complete this response. Please try again.",
                }
                yield f"data: {json.dumps(error_payload)}\n\n"
                
        return StreamingResponse(generator(), media_type="text/event-stream")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

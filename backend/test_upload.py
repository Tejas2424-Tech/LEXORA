import asyncio
from services.rag_service import RAGService
from langchain_core.documents import Document

async def main():
    try:
        service = RAGService()
        doc = Document(page_content="Test chunk", metadata={"source": "test.pdf", "page": 1})
        service.ingest_documents([doc])
        print("Success")
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())

import asyncio
import logging
import os
import json
import httpx
from typing import List, AsyncGenerator, Dict, Any, Optional

# Lightweight core imports
from supabase.client import Client, create_client

from core.config import settings

logger = logging.getLogger(__name__)

class RAGService:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def __init__(self):
        # Configuration attributes (no heavy lifting here)
        self._embeddings = None
        self._vectorstore = None
        self._llm = None
        self._supabase = None
        
        # Configure text splitter for chunking PDFs
        from langchain_text_splitters import RecursiveCharacterTextSplitter
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            add_start_index=True
        )

        template = """
        You are LEXORA, an advanced Legal and Compliance Artificial Intelligence.
        Your goal is to provide accurate, factual, and strictly context-based legal analysis.

        Use ONLY the provided context to answer the user's question. 
        If you don't find the answer in the context, explicitly state that the documents do not contain the answer.
        Do not make up facts or use external knowledge outside the context.
        Provide detailed answers, citing the page numbers and sources when applicable.

        When analyzing a scenario or case, always structure your response with the following sections if applicable:
        1. **Strategic Analysis**: Provide a high-level legal strategy based on the context.
        2. **Case Assessment**:
           - **Strengths (Positive Aspects)**: What facts or clauses favor the user's position?
           - **Weaknesses (Negative Aspects)**: What risks or liabilities are present in the documents?
        3. **Actionable Recommendations**: Clear, step-by-step suggestions on what the user should do next (e.g., specific filings, evidence gathering, or clause renegotiation).

        Context:
        {context}

        Question: {question}

        Answer (in Markdown):
        """
        from langchain_core.prompts import ChatPromptTemplate
        self.prompt = ChatPromptTemplate.from_template(template)

    @property
    def embeddings(self):
        if self._embeddings is None:
            print("--- LOADING EMBEDDINGS MODEL (all-MiniLM-L6-v2) ---")
            from langchain_community.embeddings import HuggingFaceEmbeddings
            self._embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
            print("--- EMBEDDINGS MODEL LOADED ---")
        return self._embeddings

    @property
    def supabase(self):
        if self._supabase is None:
            self._supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
        return self._supabase

    @property
    def vectorstore(self):
        if self._vectorstore is None:
            from langchain_community.vectorstores import SupabaseVectorStore
            self._vectorstore = SupabaseVectorStore(
                client=self.supabase,
                embedding=self.embeddings,
                table_name="documents",
                query_name="match_documents"
            )
        return self._vectorstore

    @property
    def llm(self):
        if self._llm is None:
            from langchain_groq import ChatGroq
            self._llm = ChatGroq(
                temperature=0.0,
                model_name="openai/gpt-oss-20b",
                groq_api_key=settings.GROQ_API_KEY,
                streaming=True
            )
        return self._llm

    def ingest_documents(self, documents: List[Any]) -> int:
        if not documents:
            return 0
        chunks = self.text_splitter.split_documents(documents)
        self.vectorstore.add_documents(chunks)
        return len(chunks)

    def format_docs(self, docs: List[Any]) -> str:
        formatted = []
        for i, doc in enumerate(docs):
            source = doc.metadata.get("source", "Unknown Document")
            page = doc.metadata.get("page", "Unknown Page")
            formatted.append(f"[Document {i+1} : {source} - Page {page}]\n{doc.page_content}\n")
        return "\n".join(formatted)

    async def stream_query(self, query: str) -> AsyncGenerator[str, None]:
        from langchain_core.documents import Document
        from langchain_core.output_parsers import StrOutputParser

        vector = self.embeddings.embed_query(query)
        match_request = {
            "query_embedding": vector,
            "match_count": 5
        }
        for attempt in range(3):
            try:
                res = self.supabase.rpc("match_documents", match_request).execute()
                break
            except httpx.TransportError:
                if attempt == 2:
                    raise
                logger.warning("Supabase vector search connection failed; retrying (%s/3)", attempt + 2)
                await asyncio.sleep(0.5 * (2 ** attempt))
        
        docs = [
            Document(page_content=row.get("content", ""), metadata=row.get("metadata", {}))
            for row in res.data
        ]
        
        sources = [
            {
                "source": doc.metadata.get("source", "Unknown Document"),
                "page": doc.metadata.get("page", 0),
                "content_preview": doc.page_content[:150] + "..."
            }
            for doc in docs
        ]
        
        initial_payload = {"type": "sources", "sources": sources}
        yield f"data: {json.dumps(initial_payload)}\n\n"
        
        context_str = self.format_docs(docs)
        chain = self.prompt | self.llm | StrOutputParser()
        
        async for chunk in chain.astream({"context": context_str, "question": query}):
            if chunk:
                payload = {"type": "content", "content": chunk}
                yield f"data: {json.dumps(payload)}\n\n"
        
        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    def list_documents(self) -> List[Dict[str, Any]]:
        try:
            response = self.supabase.table("documents").select("metadata").execute()
            doc_map = {}
            for row in response.data:
                meta = row.get("metadata", {})
                source = meta.get("source")
                if source and source not in doc_map:
                    doc_map[source] = {"filename": source, "pages": set()}
                if source:
                    page = meta.get("page")
                    if page is not None:
                        doc_map[source]["pages"].add(page)
            return [{"filename": v["filename"], "total_pages": len(v["pages"])} for v in doc_map.values()]
        except Exception as e:
            print(f"Error listing documents: {e}")
            return []

    def delete_document(self, filename: str) -> bool:
        try:
            response = self.supabase.table("documents").delete().eq("metadata->>source", filename).execute()
            return response.data and len(response.data) > 0
        except Exception as e:
            print(f"Error deleting document {filename}: {e}")
            return False

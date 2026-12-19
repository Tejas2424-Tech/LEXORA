# LEXORA - Legal & Compliance RAG Application

LEXORA is a complete, production-ready, full-stack Retrieval-Augmented Generation (RAG) application specifically designed for Legal and Compliance domains. It securely processes PDF documents, stores them in a Supabase pgvector database, and uses state-of-the-art LLMs to provide factual, context-based answers with precise source citations.

## 🌟 Features

- **End-to-End RAG Workflows**: Ingest, embed, chunk, and retrieve answers strictly from your private documents.
- **Real-Time Streaming**: Token-by-token streaming chat interface powered by Server-Sent Events (SSE) for instantaneous responses.
- **Source Citation**: Precise page number and text snippet chunk citation for all generated answers.
- **Secure File Management**: Fast PyMuPDF-based text extraction with full CRUD capabilities over indexed documents.
- **Dynamic Frontend**: Modern, dark-mode focused UI built with Next.js 14, Tailwind CSS, and Framer Motion aesthetics.
- **Scalable Vector Search**: Uses Supabase (pgvector) for cloud-hosted vector storage and HuggingFace (`all-MiniLM-L6-v2`) for embeddings.

---

## 🛠️ Tech Stack & Architecture

### Backend (Python)
- **Framework**: FastAPI (High performance, async-first backend)
- **Orchestration**: LangChain (for prompt chains and vector operations)
- **Vector Database**: Supabase (pgvector)
- **Embeddings**: HuggingFace (`all-MiniLM-L6-v2`) via `sentence-transformers`.
- **LLM**: Groq API (`openai/gpt-oss-20b`) for fast inference.
- **PDF Extraction**: PyMuPDF (`fitz`) for robust document parsing.

### Frontend (TypeScript)
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS, PostCSS, Lucide React (Icons)
- **Components**: React Dropzone, React Markdown (with Tailwind Typography)

---

## 🚀 Setup & Installation (Local Development)

### Prerequisites
1. **Python 3.10+** installed
2. **Node.js 20.9+** installed
3. A **Supabase Project** with the `pgvector` extension enabled.
4. Get a free **Groq API Key** at [console.groq.com](https://console.groq.com).

### 1. Supabase Setup
Run the following SQL in your Supabase SQL Editor:
```sql
-- Enable the pgvector extension to work with embeddings
create extension if not exists vector;

-- Create a table to store your documents
create table documents (
  id bigserial primary key,
  content text, -- corresponds to Document.page_content
  metadata jsonb, -- corresponds to Document.metadata
  embedding vector(384) -- 384 is the dimension for all-MiniLM-L6-v2
);

-- Create a function to search for documents
create or replace function match_documents (
  query_embedding vector(384),
  match_count int DEFAULT null,
  filter jsonb DEFAULT '{}'
) returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
language plpgsql
as $$
#variable_conflict use_column
begin
  return query
  select
    id,
    content,
    metadata,
    1 - (documents.embedding <=> query_embedding) as similarity
  from documents
  where metadata @> filter
  order by documents.embedding <=> query_embedding
  limit match_count;
end;
$$;
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Setup Environment Variables
cp .env.example .env
```
Open `backend/.env` and configure:
```env
GROQ_API_KEY=gsk_your_key...
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
PORT=8000
FRONTEND_URL=http://localhost:3000
ENVIRONMENT=development
```

Start the FastAPI application:
```bash
python main.py
```
*API will run on http://localhost:8000. Interactive Swagger Docs available at http://localhost:8000/docs.*

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Setup Environment Variables
cp .env.example .env.local
```
Inside `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-publishable-key
CLERK_SECRET_KEY=sk_test_your-secret-key
```

Start the Next.js development server:
```bash
npm run dev
```
*The web app will run on http://localhost:3000.*

---

## 🌐 Deployment Guide

### Deploying the Backend to Render.com (Free Tier)

1. **Push your code to GitHub**. 
2. Go to **Render.com** and click **New > Web Service**.
3. Render Configuration:
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. **Environment Variables**:
   - `GROQ_API_KEY`: Your key
   - `SUPABASE_URL`: Your Supabase URL
   - `SUPABASE_SERVICE_KEY`: Your **Service Role** key (for DB access)
   - `PYTHON_VERSION`: `3.11.10`

### Deploying the Frontend to Vercel (Free Tier)

1. Go to **Vercel.com** and click **Add New > Project**.
2. **Environment Variables**:
   - `NEXT_PUBLIC_API_URL`: `<YOUR_RENDER_BACKEND_URL>/api`
   - `NEXT_PUBLIC_SUPABASE_URL`: Your URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Anon key

---

## 📝 Usage Guide

1. Navigate to the **Knowledge Base (Documents)** section on the left sidebar.
2. Upload any `.pdf` Legal document. It will be chunked, embedded locally, and stored in Supabase.
3. Navigate to **Chat Assistant** to ask questions about your documents. LEXORA will retrieve context and stream back an answer with citations.

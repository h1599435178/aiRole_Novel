# AI Novel Writing Platform

This is an AI-powered novel writing platform that integrates with Dify RAG service.

## Features

- **Novel Management**: Create, edit, and delete novels.
- **Chapter Editor**: Write chapters with auto-save functionality.
- **AI Assistant**: Generate content and chat with AI (powered by Dify) directly in the editor.
- **Character Management**: Keep track of characters for each novel.
- **Authentication**: Secure access with Supabase Auth.

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **AI**: Dify RAG Service

## Getting Started

1.  **Clone the repository**
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Environment Setup**:
    - Ensure you have a `.env` file in the root directory.
    - Add your Supabase URL and Anon Key (should be auto-populated if you used the tool).
    - Add your `DIFY_API_KEY` and `DIFY_BASE_URL` (if different from default) to `.env`.
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    DIFY_API_KEY=your_dify_api_key
    DIFY_BASE_URL=https://api.dify.ai/v1
    ```
4.  **Run the application**:
    ```bash
    npm run dev
    ```
    This command starts both the frontend (port 5173) and backend (port 3001) concurrently.

## Authentication

The application requires authentication. You can sign up for a new account or sign in with an existing one on the `/auth` page.
Emails are required for Supabase Auth, but depending on your Supabase project settings, email confirmation might be required or disabled.

## AI Integration

To use the AI features:
1.  Create an App in Dify.
2.  Get the API Key.
3.  Set `DIFY_API_KEY` in `.env`.
4.  Ensure your Dify App has a `context` variable in its prompt configuration if you want context-aware generation.

## Supabase RAG Knowledge Base

Enable pgvector and create tables/functions:

```sql
-- Enable extension
create extension if not exists vector;

-- Knowledge items table
create table if not exists public.knowledge (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  novel_id uuid not null,
  kind text not null check (kind in ('chapter','source')),
  title text,
  content text,
  embedding vector(1536),
  created_at timestamptz default now()
);

-- RLS policies
alter table public.knowledge enable row level security;
create policy "Users insert own knowledge"
on public.knowledge for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users select own knowledge"
on public.knowledge for select
to authenticated
using (auth.uid() = user_id);

-- Match function: cosine similarity
create or replace function public.match_knowledge(
  novel uuid,
  uid uuid,
  query_embedding vector(1536),
  match_count int default 5
) returns table (
  id uuid,
  kind text,
  title text,
  content text,
  similarity float
) language sql stable as $$
  select k.id, k.kind, k.title, k.content,
         1 - (k.embedding <=> query_embedding) as similarity
  from public.knowledge k
  where k.novel_id = novel and k.user_id = uid
  order by k.embedding <=> query_embedding
  limit match_count
$$;
```

Workflow:
- Add models with API Base and API Key in Settings → Model Manager
- Sync knowledge: compute embeddings for Chapters and Sources and upsert into public.knowledge
- During generation, compute query embedding and call `match_knowledge` for top-K context

Notes:
- Embedding model defaults to `text-embedding-3-small` (1536 dims). Adjust table dim if you change model.

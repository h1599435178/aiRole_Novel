# AI Novel Writing Platform - Technical Architecture

## 1. System Architecture

```mermaid
graph TD
    Client[React Frontend] <--> API[Express Backend]
    API <--> DB[(Supabase)]
    API <--> Dify[Dify RAG Service]
```

## 2. Technology Stack

- **Frontend**:
  - Framework: React 18
  - Build Tool: Vite
  - Language: TypeScript
  - Styling: Tailwind CSS
  - State Management: Zustand
  - Routing: React Router DOM
  - UI Components: Lucide React (Icons), Headless UI / Radix UI (if needed)
  - Editor: Tiptap or similar for rich text editing.

- **Backend**:
  - Framework: Express.js (Node.js)
  - Language: TypeScript
  - Role: Proxy requests to Dify (hiding API keys), Handle DB operations.

- **Database**:
  - **Supabase**: PostgreSQL
  - **Auth**: Supabase Auth (Email/Password)
  - **Storage**: Supabase Storage (for Cover images)

- **AI Integration**:
  - **Dify API**: Uses the Completion or Chat-messages API.

## 3. Data Model (Supabase)

### `novels`
- `id`: UUID (PK)
- `user_id`: UUID (FK to auth.users)
- `title`: Text
- `description`: Text
- `cover_url`: Text
- `created_at`: Timestamptz
- `updated_at`: Timestamptz

### `chapters`
- `id`: UUID (PK)
- `novel_id`: UUID (FK to novels.id)
- `title`: Text
- `content`: Text (Large Text)
- `order_index`: Integer
- `created_at`: Timestamptz
- `updated_at`: Timestamptz

### `characters`
- `id`: UUID (PK)
- `novel_id`: UUID (FK to novels.id)
- `name`: Text
- `description`: Text
- `avatar_url`: Text

### `settings` (World Building)
- `id`: UUID (PK)
- `novel_id`: UUID (FK to novels.id)
- `category`: Text (Location, History, Magic)
- `title`: Text
- `content`: Text

## 4. API Design

### Novel Routes
- `GET /api/novels`: List user's novels
- `POST /api/novels`: Create novel
- `GET /api/novels/:id`: Get details

### Chapter Routes
- `GET /api/novels/:id/chapters`: List chapters
- `POST /api/chapters`: Create chapter
- `PUT /api/chapters/:id`: Update content

### AI Routes
- `POST /api/ai/generate`:
  - Body: `{ prompt, context, conversation_id }`
  - Logic: Calls Dify API with constructed prompt including character/world context.

## 5. Security
- **RLS (Row Level Security)**: Enabled on Supabase tables to ensure users only access their own data.
- **Environment Variables**: API Keys stored in `.env` (Server-side).

## 6. Directory Structure
```
/
  src/
    components/
    pages/
    hooks/
    store/
    types/
    utils/
  api/
    routes/
    controllers/
    services/ (DifyService)
  supabase/
    migrations/
```

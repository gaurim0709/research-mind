# ResearchMind — Multi-Agent Research Assistant

ResearchMind is a production-ready, full-stack web application that serves as an autonomous research assistant. Users submit a research topic (e.g. "Impact of generative AI on education"), and the system deploys three specialized AI agents in sequence to gather resources, extract insights, and write a structured research report containing citations.

---

## Architecture Diagram (ASCII)

```text
               +----------------------------------------+
               |           Next.js 15 Frontend          |
               | (Supabase Auth / client-side queries)  |
               +-------------------+------------+-------+
                                   |            ^
            1. POST /research      |            |  3. Stream Updates
               (Topic payload)     v            |     (Server-Sent Events)
               +-------------------+------------+-------+
               |             FastAPI Backend            |
               |      (CORS-enabled /health & /research) |
               +-------------------+--------------------+
                                   |
                                   v  2. LangGraph Execution
                   +---------------+---------------+
                   |       ResearchState (State)   |
                   +---------------+---------------+
                                   |
                                   | Sequential nodes
                                   v
                      +------------+------------+
                      |   Node 1: Search Agent  | ===> Tavily API (Web Search)
                      +------------+------------+
                                   |
                                   v
                      +------------+------------+
                      |  Node 2: Analyst Agent  | ===> Gemini 1.5 Flash (Extraction)
                      +------------+------------+
                                   |
                                   v
                      +------------+------------+
                      |   Node 3: Writer Agent  | ===> Gemini 1.5 Flash (Markdown Synthesis)
                      +------------+------------+
                                   |
                                   v  4. Done
                           [ Graph END ]
```

---

## Tech Stack
*   **Frontend**: Next.js 15 (App Router), Tailwind CSS, Framer Motion, react-markdown, Lucide React.
*   **Backend**: FastAPI, LangGraph, Uvicorn, Python 3.10+.
*   **AI Models**: Google Gemini 1.5 Flash (LLM), Tavily Search API (Web search).
*   **Database & Auth**: Supabase (Postgres & Google OAuth authentication).

---

## Environment Variables

### Backend (`/backend/.env`)
Create a `.env` file in the `/backend` folder based on `.env.example`:

| Key | Description | Required |
|---|---|---|
| `GEMINI_API_KEY` | API Key from Google AI Studio | Yes (for analysis & report synthesis) |
| `TAVILY_API_KEY` | API Key from Tavily Search (free tier) | Yes (for live web searches) |
| `PORT` | Local server port (Default: `8000`) | No |

### Frontend (`/frontend/.env.local`)
Create a `.env.local` file in the `/frontend` folder based on `.env.example`:

| Key | Description | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project API endpoint URL | Yes (for auth and saving reports) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| Supabase anon public API key | Yes (for browser-side interactions) |
| `NEXT_PUBLIC_BACKEND_URL` | Address of the FastAPI server | Yes (Default: `http://localhost:8000`) |

---

## Supabase Database Setup

Run the following SQL in your **Supabase SQL Editor** to create the `reports` table with Row Level Security (RLS) policies:

```sql
-- Enable UUID generation extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create the reports table
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    report_markdown TEXT NOT NULL,
    citations JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can read only their own reports
CREATE POLICY "Allow users to read their own reports" 
    ON public.reports 
    FOR SELECT 
    TO authenticated 
    USING (auth.uid() = user_id);

-- Policy: Authenticated users can insert only their own reports
CREATE POLICY "Allow users to insert their own reports" 
    ON public.reports 
    FOR INSERT 
    TO authenticated 
    WITH CHECK (auth.uid() = user_id);

-- Create index for speed optimization
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.reports(user_id);
```

---

## How to Run Locally

### 1. Start the Backend API
1.  Navigate to the `/backend` directory:
    ```bash
    cd backend
    ```
2.  Activate the virtual environment:
    *   **Windows**: `.\venv\Scripts\activate`
    *   **Mac/Linux**: `source venv/bin/activate`
3.  Install dependencies (if not done already):
    ```bash
    pip install -r requirements.txt
    ```
4.  Run the server:
    ```bash
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
    ```
5.  The backend runs at `http://localhost:8000`. You can inspect the health check at `http://localhost:8000/health`.

### 2. Start the Frontend
1.  Navigate to the `/frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies (if not done already):
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open `http://localhost:3000` in your web browser.

---

## Deployment Instructions

### 1. Backend Deployment (Railway)
1.  Create a project on [Railway](https://railway.app).
2.  Deploy your repository or link the subfolder `/backend`.
3.  Add the following **Environment Variables** in the Railway Settings:
    *   `GEMINI_API_KEY`
    *   `TAVILY_API_KEY`
4.  Railway reads the `Procfile` automatically and exposes the web server port.
5.  Copy your Railway deployment URL (e.g. `https://researchmind-api.up.railway.app`).

### 2. Frontend Deployment (Vercel)
1.  Create a project on [Vercel](https://vercel.com).
2.  Link your repository, and set the **Root Directory** to `frontend`.
3.  Add the following **Environment Variables** in the Vercel dashboard:
    *   `NEXT_PUBLIC_SUPABASE_URL`
    *   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
    *   `NEXT_PUBLIC_BACKEND_URL` (use your deployed Railway URL!)
4.  Click **Deploy**. Vercel handles compilation, routing, and deployment.

### 3. Supabase Auth Configuration
To allow users to login via Google OAuth:
1.  Go to the Google Cloud Console, create a web application credential, and configure redirects to your Supabase Project URL callback.
2.  In the Supabase Dashboard, go to **Auth** -> **Providers** -> **Google**, toggle **Enabled**, and fill in the Google Client ID and Google Client Secret.

---

## Live Demo Placeholder
Deployed Application: [Insert Live Demo Link Here]

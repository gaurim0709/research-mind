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

-- Policy to allow authenticated users to select only their own records
CREATE POLICY "Allow users to read their own reports" 
    ON public.reports 
    FOR SELECT 
    TO authenticated 
    USING (auth.uid() = user_id);

-- Policy to allow authenticated users to insert their own records
CREATE POLICY "Allow users to insert their own reports" 
    ON public.reports 
    FOR INSERT 
    TO authenticated 
    WITH CHECK (auth.uid() = user_id);

-- Create an index on user_id for performance optimization when listing history
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.reports(user_id);

-- Execute this in the Supabase SQL Editor
-- B2B Pivot: Add telemetry_logs JSONB column for Anti-Vibe-Coding detection

ALTER TABLE public.interview_sessions 
ADD COLUMN IF NOT EXISTS telemetry_logs JSONB DEFAULT '[]'::jsonb;

-- Add an index for efficient querying of telemetry data
CREATE INDEX IF NOT EXISTS idx_interview_sessions_telemetry 
ON public.interview_sessions USING gin (telemetry_logs);

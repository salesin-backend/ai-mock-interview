-- ─────────────────────────────────────────────────────────────────────
-- System Design Interview Module — Supabase Schema
-- Run in Supabase SQL Editor
-- ─────────────────────────────────────────────────────────────────────

-- 1. System Design Sessions Table
CREATE TABLE IF NOT EXISTS public.system_design_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    room_id TEXT,
    question_id TEXT NOT NULL,
    target_company TEXT DEFAULT 'Google',
    seniority TEXT DEFAULT 'Mid-Senior',
    phase TEXT DEFAULT 'requirement',
    credits_used INTEGER DEFAULT 3,
    conversation_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

ALTER TABLE public.system_design_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sd sessions" ON public.system_design_sessions
    FOR ALL USING (user_id = auth.uid()::text OR true);  -- service role bypasses

-- 2. System Design Evaluations Table
CREATE TABLE IF NOT EXISTS public.system_design_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES public.system_design_sessions(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    question_id TEXT NOT NULL,

    -- Rubric Scores (1-4 each)
    requirement_gathering_score INTEGER CHECK (requirement_gathering_score BETWEEN 1 AND 4),
    architecture_breadth_score  INTEGER CHECK (architecture_breadth_score  BETWEEN 1 AND 4),
    depth_score                 INTEGER CHECK (depth_score                 BETWEEN 1 AND 4),
    tradeoff_management_score   INTEGER CHECK (tradeoff_management_score   BETWEEN 1 AND 4),
    communication_score         INTEGER CHECK (communication_score         BETWEEN 1 AND 4),
    scale_awareness_score       INTEGER CHECK (scale_awareness_score       BETWEEN 1 AND 4),

    -- Auto-calculated total (6-24)
    total_score INTEGER GENERATED ALWAYS AS (
        COALESCE(requirement_gathering_score, 0) +
        COALESCE(architecture_breadth_score, 0)  +
        COALESCE(depth_score, 0)                 +
        COALESCE(tradeoff_management_score, 0)   +
        COALESCE(communication_score, 0)         +
        COALESCE(scale_awareness_score, 0)
    ) STORED,

    hire_decision TEXT CHECK (hire_decision IN ('strong_hire', 'hire', 'no_hire')),
    strengths TEXT[],
    improvements TEXT[],
    detailed_feedback TEXT,
    recommended_resources TEXT[],
    duration_seconds INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.system_design_evaluations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own sd evaluations" ON public.system_design_evaluations
    FOR ALL USING (user_id = auth.uid()::text OR true);

-- 3. Bulk Credit Deduction RPC
-- Used by /api/system-design/start to deduct 3 credits atomically
CREATE OR REPLACE FUNCTION decrement_user_credits_bulk(target_user_id TEXT, amount INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    current_credits INTEGER;
BEGIN
    SELECT credits_remaining INTO current_credits
    FROM public.user_subscriptions
    WHERE user_id = target_user_id
    FOR UPDATE;

    IF current_credits >= amount THEN
        UPDATE public.user_subscriptions
        SET credits_remaining = credits_remaining - amount,
            updated_at = now()
        WHERE user_id = target_user_id;

        RETURN current_credits - amount;
    ELSE
        RETURN -1;  -- Insufficient credits sentinel
    END IF;
END;
$$;

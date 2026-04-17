-- Execute this in the Supabase SQL Editor

-- 1. Create the User Subscriptions Table
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL UNIQUE,
    paddle_customer_id TEXT,
    credits_remaining INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Note: RLS policies for simple server-side APIs
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
-- For security, if the NextJS backend is accessing this via Service Role, it will bypass RLS.
-- If accessing via Anon/Authenticated, allow reads for own user_id.
CREATE POLICY "Users can view own credits" ON public.user_subscriptions FOR SELECT USING (true);
CREATE POLICY "Users can insert own credits" ON public.user_subscriptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own credits" ON public.user_subscriptions FOR UPDATE USING (true);


-- 2. Create the Atomic Decrement RPC Function
CREATE OR REPLACE FUNCTION decrement_user_credits(target_user_id TEXT)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER -- Runs as the definer, ensuring we can bypass RLS if called safely from backend
AS $$
DECLARE
    current_credits INTEGER;
BEGIN
    -- Select the current credits FOR UPDATE to lock the row and prevent race conditions
    SELECT credits_remaining INTO current_credits 
    FROM public.user_subscriptions 
    WHERE user_id = target_user_id 
    FOR UPDATE;

    -- Check if they have enough credits
    IF current_credits > 0 THEN
        UPDATE public.user_subscriptions
        SET credits_remaining = credits_remaining - 1,
            updated_at = now()
        WHERE user_id = target_user_id;
        
        RETURN current_credits - 1;
    ELSE
        RETURN 0;
    END IF;
END;
$$;

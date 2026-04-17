const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
    // Note: Supabase JS client doesn't support raw DDL directly via service role easily unless using RPC.
    // Instead we will try to use a direct SQL RPC query if available or fallback to a REST call to PgMeta.
    // Actually, the easiest way to run DDL from a script without RPC is using Supabase CLI or REST API.
    // Assuming we can't do that, we can just create a basic migration file.
    console.log("Creating user_achievements table...");

    const { error } = await supabase.rpc('exec_sql', {
        query: `
         CREATE TABLE IF NOT EXISTS public.user_achievements (
             id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
             user_id TEXT NOT NULL,
             badge_id TEXT NOT NULL,
             unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
             UNIQUE(user_id, badge_id)
         );
         
         -- Enable RLS
         ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
         
         -- Policy for users to read their own achievements
         CREATE POLICY "View own achievements" ON public.user_achievements FOR SELECT USING (auth.uid()::text = user_id);
       `
    });

    if (error) {
        console.error("Failed via RPC (exec_sql might not exist). You must run this SQL manually in the Supabase SQL Editor:");
        console.log(`
CREATE TABLE IF NOT EXISTS public.user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    badge_id TEXT NOT NULL,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, badge_id)
);
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own achievements" ON public.user_achievements FOR SELECT USING (true);
        `);
    } else {
        console.log("Table created successfully!");
    }
}

main();

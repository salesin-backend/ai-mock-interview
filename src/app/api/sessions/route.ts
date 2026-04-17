import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { createAppRateLimiter } from "@/lib/security/rate-limit";
import { clerkClient } from "@clerk/nextjs/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

const CreateSessionSchema = z.object({
    targetCompany: z.string().min(1),
    targetRole: z.string().min(1),
    seniorityLevel: z.string().min(1),
    interviewType: z.string().min(1),
    scenarioId: z.string().uuid().optional(),
    jobDescription: z.string(),
    resumeText: z.string()
});

/*
  SQL DDL for reference (if table doesn't exist):
  CREATE TABLE interview_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT NOT NULL,
    target_company TEXT NOT NULL,
    target_role TEXT NOT NULL,
    seniority_level TEXT NOT NULL,
    interview_type TEXT NOT NULL,
    job_description TEXT,
    resume_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  );
*/

export async function POST(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Unified DDoS Protection / API Spam (e.g. 10 requests per minute)
    const rateLimiter = createAppRateLimiter(10, "1 m");
    if (rateLimiter) {
        const { success } = await rateLimiter.limit(`sessions_create_${userId}`);
        if (!success) {
            return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
        }
    }

    try {
        const body = await req.json();
        const parsed = CreateSessionSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid payload", details: parsed.error.issues }, { status: 400 });
        }

        // 2. Strict Business Logic - Atomic Credit Decrement via RPC
        const { data: newCreditBalance, error: rpcError } = await supabaseAdmin.rpc("decrement_user_credits", {
            target_user_id: userId
        });

        if (rpcError) {
            console.error("RPC Error:", rpcError);
            return NextResponse.json({ error: "Failed to process credits" }, { status: 500 });
        }

        if (newCreditBalance === 0) {
            // They did not have enough credits to proceed (or RPC prevented negative balance)
            return NextResponse.json({
                error: "Insufficient Credits",
                message: "You have run out of interview credits. Please purchase a Pro Pack to continue practicing."
            }, { status: 402 }); // 402 Payment Required
        }

        // 3. Keep Edge Cache in Sync - Update Clerk publicMetadata
        const clerk = await clerkClient();
        await clerk.users.updateUserMetadata(userId, {
            publicMetadata: {
                credits_remaining: newCreditBalance
            }
        });

        // 4. Create the Session
        const sessionData: Record<string, any> = {
            user_id: userId,
            target_company: parsed.data.targetCompany,
            target_role: parsed.data.targetRole,
            seniority_level: parsed.data.seniorityLevel,
            interview_type: parsed.data.interviewType,
            job_description: parsed.data.jobDescription,
            resume_text: parsed.data.resumeText,
        };
        if (parsed.data.scenarioId) {
            sessionData.scenario_id = parsed.data.scenarioId;
        }

        const { data, error } = await supabaseAdmin
            .from("interview_sessions")
            .insert(sessionData)
            .select("id")
            .single();

        if (error) throw error;

        return NextResponse.json({ sessionId: data.id, remainingCredits: newCreditBalance });
    } catch (err: any) {
        console.error("Failed to create session:", err);
        return NextResponse.json({ error: "Failed to create session in Supabase" }, { status: 500 });
    }
}

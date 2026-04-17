import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const resolvedParams = await params;
        const sessionId = resolvedParams.id;
        if (!sessionId) {
            return NextResponse.json({ error: "Missing session ID" }, { status: 400 });
        }

        const { data, error } = await supabaseAdmin
            .from("interview_sessions")
            .select("*")
            .eq("id", sessionId)
            .eq("user_id", userId) // Security: ensure the user owns this session
            .single();

        if (error || !data) {
            return NextResponse.json({ error: "Session not found or forbidden" }, { status: 404 });
        }

        // Map column names to camelCase for the frontend
        return NextResponse.json({
            targetCompany: data.target_company,
            targetRole: data.target_role,
            seniorityLevel: data.seniority_level,
            interviewType: data.interview_type,
            jobDescription: data.job_description,
            resumeText: data.resume_text,
            scenario_id: data.scenario_id || null,
        });
    } catch (err: any) {
        console.error("Failed to fetch session:", err);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

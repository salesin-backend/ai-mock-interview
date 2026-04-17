import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import type { TelemetryFlushPayload } from "@/lib/telemetry/telemetry-types";

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

/**
 * POST /api/telemetry
 * Receives buffered telemetry events from the client and persists them to Supabase.
 * 
 * SECURITY: Enforces IDOR prevention by verifying the authenticated user owns the session.
 */
export async function POST(req: Request) {
    // 1. Authentication — Strict Clerk server-side check
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body: TelemetryFlushPayload = await req.json();
        const { sessionId, events } = body;

        if (!sessionId || !events || !Array.isArray(events) || events.length === 0) {
            return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
        }

        // 2. IDOR Prevention — Verify the authenticated user owns this session
        const { data: session, error: fetchError } = await supabaseAdmin
            .from("interview_sessions")
            .select("user_id, telemetry_logs")
            .eq("id", sessionId)
            .single();

        if (fetchError || !session) {
            return NextResponse.json({ error: "Session not found" }, { status: 404 });
        }

        if (session.user_id !== userId) {
            console.warn(`IDOR ATTEMPT: User ${userId} tried to write telemetry to session ${sessionId} owned by ${session.user_id}`);
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // 3. Merge new events with existing telemetry logs (append, not overwrite)
        const existingLogs: any[] = session.telemetry_logs || [];
        const mergedLogs = [...existingLogs, ...events];

        // 4. Write merged telemetry to Supabase
        const { error: updateError } = await supabaseAdmin
            .from("interview_sessions")
            .update({ telemetry_logs: mergedLogs })
            .eq("id", sessionId);

        if (updateError) {
            console.error("Telemetry write error:", updateError);
            return NextResponse.json({ error: "Failed to persist telemetry" }, { status: 500 });
        }

        return NextResponse.json({ received: events.length, total: mergedLogs.length });

    } catch (err: any) {
        console.error("Telemetry endpoint error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

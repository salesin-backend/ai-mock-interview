import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { createClerkSupabaseClient } from "@/lib/supabase/client";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { scrubPII } from "@/lib/security/pii-scrubber";
import { createAppRateLimiter } from "@/lib/security/rate-limit";
import { logSecurityEvent } from "@/lib/security/audit-logger";

// Vercel Serverless Timeout Override — n8n round-trip can take time
export const maxDuration = 60;

// Lazy Supabase admin init
let _supabaseAdmin: ReturnType<typeof createClient> | null = null;
function getSupabaseAdmin() {
    if (!_supabaseAdmin) {
        _supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );
    }
    return _supabaseAdmin;
}

// App-level limitation: 20 Evaluations per user per day
const evalRateLimiter = createAppRateLimiter(20, "1 d");

// ──────────────────────────────────────────────────────────────────
// Zod Schemas
// ──────────────────────────────────────────────────────────────────

const EvaluateSchema = z.object({
    roomId: z.string().optional(),
    files: z.record(z.string(), z.string().max(50000, "File too large")).default({}),
    activeFile: z.string().max(500).default(""),
    language: z.string().max(50).default("javascript"),
    thoughtProcess: z.string().max(10000).default(""),
    problemContext: z.string().max(5000).default(""),
    targetCompany: z.string().max(100).default("Google"),
    seniority: z.string().max(100).default("Mid-Level"),
    codeTimeline: z.array(z.any()).max(5000).default([]),
    candidateAIPrompts: z.array(z.any()).max(100).default([]),
    proctoringEvents: z.array(z.any()).max(1000).default([]),
});

// Schema we expect back from the n8n/DeepSeek evaluator
const N8nResponseSchema = z.object({
    feedback: z.string(),
    technicalScore: z.number().min(0).max(100),
    aiFluency: z.object({
        prompt_engineering_score: z.number().min(0).max(100),
        critical_evaluation_score: z.number().min(0).max(100),
        integration_quality: z.number().min(0).max(100),
        independence_score: z.number().min(0).max(100),
        communication_score: z.number().min(0).max(100),
    }),
    companyFitScore: z.number().min(0).max(100),
    vibeCodeWarning: z.boolean(),
    followUpQuestion: z.string(),
    scores: z.object({
        codeCorrectness: z.number(),
        complexity: z.number(),
        tradeOffArticulation: z.number(),
        reasoningClarity: z.number(),
    }),
});

export async function POST(req: Request) {

    // 1. Strict CORS & Target Origin Validation
    const origin = req.headers.get("origin");
    const allowedOrigin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    if (process.env.NODE_ENV === "production" && origin && origin !== allowedOrigin) {
        void logSecurityEvent('cors_violation', null, { endpoint: "/api/interview/evaluate", origin });
        return NextResponse.json({ error: "Forbidden: Invalid Origin" }, { status: 403 });
    }

    // 2. Authentication
    const { userId, getToken } = await auth();
    if (!userId) {
        void logSecurityEvent('unauthorized_access', null, { endpoint: "/api/interview/evaluate" });
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Rate Limiting
    if (evalRateLimiter) {
        const { success } = await evalRateLimiter.limit(`eval_${userId}`);
        if (!success) {
            void logSecurityEvent('rate_limit_exceeded', userId, { endpoint: "/api/interview/evaluate" });
            return NextResponse.json(
                { error: "Daily Evaluation quota exceeded. Please try again tomorrow." },
                { status: 429 }
            );
        }
    }

    try {
        const body = await req.json();
        const parsed = EvaluateSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
        }

        let {
            files,
            activeFile,
            language,
            thoughtProcess,
            problemContext,
            targetCompany,
            seniority,
            codeTimeline,
            candidateAIPrompts,
            proctoringEvents,
            roomId
        } = parsed.data;

        // ── PII Scrubbing (OWASP LLM06) ──
        thoughtProcess = scrubPII(thoughtProcess, userId);
        problemContext = scrubPII(problemContext, userId);
        const scrubbedFiles: Record<string, string> = {};
        for (const [filename, content] of Object.entries(files)) {
            scrubbedFiles[filename] = scrubPII(content, userId);
        }
        files = scrubbedFiles;

        // ── Deterministic Trust Score ──
        let trustScore = 100;
        proctoringEvents.forEach((event: any) => {
            if (event.type === "tab_switch_warning") trustScore -= 20;
            if (event.type === "loss_of_focus_warning") trustScore -= 10;
            if (event.type === "liveness_warning") trustScore -= 50;
        });
        trustScore = Math.max(0, trustScore);

        // ── Fetch Telemetry Logs from Supabase ──
        let telemetryLogs: any[] = [];
        if (roomId && roomId !== "test-room" && roomId !== "demo-room") {
            const { data: sessionData } = await getSupabaseAdmin()
                .from("interview_sessions")
                .select("telemetry_logs")
                .eq("id", roomId)
                .single() as { data: { telemetry_logs: any[] } | null };
            telemetryLogs = sessionData?.telemetry_logs || [];
        }

        // ══════════════════════════════════════════════════════════════
        // PROXY TO n8n WEBHOOK — All AI reasoning happens externally
        // ══════════════════════════════════════════════════════════════

        const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;
        if (!n8nWebhookUrl) {
            return NextResponse.json(
                { error: "Evaluation service not configured. N8N_WEBHOOK_URL is missing." },
                { status: 503 }
            );
        }

        const n8nPayload = {
            sessionId: roomId,
            userId,
            files,
            activeFile,
            language,
            thoughtProcess,
            problemContext,
            targetCompany,
            seniority,
            codeTimeline: codeTimeline.slice(0, 100),
            candidateAIPrompts: candidateAIPrompts.slice(0, 50),
            telemetryLogs,
            trustScore,
            proctoringEvents,
        };

        const n8nResponse = await fetch(n8nWebhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(n8nPayload),
        });

        if (!n8nResponse.ok) {
            console.error("n8n webhook error:", n8nResponse.status, await n8nResponse.text().catch(() => ""));
            return NextResponse.json(
                { error: "External evaluation service returned an error." },
                { status: 502 }
            );
        }

        const rawResult = await n8nResponse.json();
        const validatedResult = N8nResponseSchema.safeParse(rawResult);

        if (!validatedResult.success) {
            console.error("n8n response validation failed:", validatedResult.error.issues);
            return NextResponse.json(
                { error: "Evaluation response from external service was malformed." },
                { status: 502 }
            );
        }

        const evalData = validatedResult.data;

        // ── Map to frontend response schema ──
        const parsedResult: any = {
            feedback: evalData.feedback,
            scores: {
                codeCorrectness: evalData.scores.codeCorrectness,
                complexity: evalData.scores.complexity,
                tradeOffArticulation: evalData.scores.tradeOffArticulation,
                reasoningClarity: evalData.scores.reasoningClarity,
                aiFluency: evalData.aiFluency,
            },
            technicalScore: evalData.technicalScore,
            companyFitScore: evalData.companyFitScore,
            vibe_coding_warning: evalData.vibeCodeWarning,
            followUpQuestion: evalData.followUpQuestion,
            proctoring: { trustScore, events: proctoringEvents },
        };

        // ── Persist to Supabase ──
        if (userId) {
            try {
                const clerkToken = await getToken({ template: "supabase" });
                if (clerkToken) {
                    const supabase = createClerkSupabaseClient(clerkToken);

                    if (roomId && roomId !== "test-room" && roomId !== "demo-room") {
                        // Calculate weighted AI fluency score for the legacy column
                        const aif = evalData.aiFluency;
                        const weightedAiFluency = Math.round(
                            aif.prompt_engineering_score * 0.25 +
                            aif.critical_evaluation_score * 0.25 +
                            aif.integration_quality * 0.20 +
                            aif.independence_score * 0.15 +
                            aif.communication_score * 0.15
                        );

                        await supabase
                            .from('interview_metrics')
                            .insert({
                                session_id: roomId,
                                user_id: userId,
                                trust_score: trustScore,
                                ai_collaboration_score: weightedAiFluency,
                                code_correctness: evalData.scores.codeCorrectness,
                                feedback: evalData.feedback,
                                code_timeline: codeTimeline,
                                prompts: candidateAIPrompts
                            });

                        // Gamification Badges
                        const unlockedBadges = ["first_blood"];
                        if (trustScore >= 100) unlockedBadges.push("trusted_engineer");
                        if (weightedAiFluency > 90) unlockedBadges.push("top_tier_communicator");

                        for (const badge of unlockedBadges) {
                            await supabase.from('user_achievements').insert({
                                user_id: userId,
                                badge_id: badge
                            });
                        }

                        parsedResult.dbSessionId = roomId;
                    }
                }
            } catch (dbError) {
                console.error("Failed to save to database but continuing:", dbError);
            }
        }

        return NextResponse.json(parsedResult);
    } catch (error: any) {
        console.error("Evaluation API Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to evaluate code." },
            { status: 500 }
        );
    }
}

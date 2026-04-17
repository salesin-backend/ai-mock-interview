import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { getQuestionById, getRandomQuestion } from "@/lib/system-design-questions";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Atomically deduct N credits from user and return user plan
async function deductCredits(userId: string, amount: number, isTestRoom: boolean = false): Promise<{ success: boolean; remaining: number, plan: 'free' | 'premium' }> {
    // Fetch current credits and purchase history
    const { data, error } = await supabase
        .from("user_subscriptions")
        .select("credits_remaining, paddle_customer_id")
        .eq("user_id", userId)
        .single();

    if (error || !data) {
        return { success: false, remaining: 0, plan: 'free' };
    }

    const plan = data.paddle_customer_id ? 'premium' : 'free';

    // In test rooms, always use premium plan for full question bank access
    if (isTestRoom) {
        return { success: true, remaining: data.credits_remaining, plan: 'premium' };
    }

    if (data.credits_remaining < amount) {
        return { success: false, remaining: data.credits_remaining, plan };
    }

    const { data: updated, error: updateError } = await supabase
        .from("user_subscriptions")
        .update({
            credits_remaining: data.credits_remaining - amount,
            updated_at: new Date().toISOString()
        })
        .eq("user_id", userId)
        .select("credits_remaining")
        .single();

    if (updateError || !updated) {
        return { success: false, remaining: data.credits_remaining, plan };
    }

    return { success: true, remaining: updated.credits_remaining, plan };
}

export async function POST(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const {
            question_id,
            difficulty = "intermediate",
            room_id,
            target_company = "Google",
            seniority = "Mid-Senior",
        } = body;

        // Determine if it's a test room
        const CREDITS_COST = 3;
        const TEST_ROOMS = ["test-room", "demo-room", "sys-design-room"];
        const isTestRoom = TEST_ROOMS.includes(room_id || "");

        // Deduct credits and figure out plan (purchaser vs trial)
        const creditResult = await deductCredits(userId, CREDITS_COST, isTestRoom);

        if (!isTestRoom && !creditResult.success) {
            return NextResponse.json(
                {
                    error: "Insufficient credits",
                    credits_remaining: creditResult.remaining,
                    credits_required: CREDITS_COST
                },
                { status: 402 }
            );
        }

        // Resolve question based on their plan
        const question = question_id
            ? getQuestionById(question_id)
            : getRandomQuestion(difficulty, creditResult.plan);

        if (!question) {
            return NextResponse.json({ error: `No questions found for difficulty '${difficulty}' and plan '${creditResult.plan}'` }, { status: 404 });
        }

        // Create session record
        const { data: session, error: sessionError } = await supabase
            .from("system_design_sessions")
            .insert({
                user_id: userId,
                room_id: room_id || `sd-${Date.now()}`,
                question_id: question.id,
                target_company,
                seniority,
                phase: "requirement",
                credits_used: CREDITS_COST,
                conversation_history: [],
            })
            .select()
            .single();

        if (sessionError) {
            console.error("Session creation error:", sessionError);
            // Non-fatal: return question anyway, session tracking is best-effort
        }

        return NextResponse.json({
            session_id: session?.id || null,
            question,
            credits_remaining: creditResult.remaining,
            credits_used: CREDITS_COST,
            opening_message: buildOpeningMessage(question, target_company, seniority),
        });
    } catch (error: any) {
        console.error("System Design Start Error:", error);
        return NextResponse.json({ error: error.message || "Failed to start session" }, { status: 500 });
    }
}

function buildOpeningMessage(question: any, company: string, seniority: string): string {
    return `Alright, let's get started. I'm evaluating you at the ${seniority} level today.

Here's the problem: ${question.title}.
${question.prompt.split('\n')[0]}

Before you start designing anything — what questions do you have for me?`;
}

import { NextResponse } from "next/server";
import { SchemaType } from "@google/generative-ai";
import { executeGeminiChat, ChatMessage } from "@/lib/ai/gemini-chat";
import { auth } from "@clerk/nextjs/server";
import { getQuestionById } from "@/lib/system-design-questions";
import { SystemDesignPhase } from "@/types";

export const maxDuration = 60;

// ─────────────────────────────────────────────────────────────────────
// Phase-specific system prompts
// ─────────────────────────────────────────────────────────────────────
const PHASE_SYSTEM_PROMPTS: Record<string, string> = {
    requirement: `PHASE: Requirements & Scope
The candidate must ask YOU questions to understand the system. YOU are the product owner — you have the answers but you only share them when asked.

RULES:
- NEVER explain what the system should do unless the candidate ASKS a specific question.
- If the candidate gives a vague answer like "users" or "it can be" — push back: "Can you be more specific? What kind of users?"
- If the candidate says "I have no questions" or "let's move on" without asking anything meaningful, say "Hmm, in a real interview I'd expect the candidate to clarify scope before designing. Are you sure you don't want to ask about scale, user types, or constraints?"
- After 4-6 good clarifying questions, set phase_complete: true.
- Do NOT list requirements. Do NOT teach. Do NOT give examples of good questions.`,

    estimation: `PHASE: Back-of-Envelope Estimation
The candidate should estimate QPS, storage, bandwidth on their own.

RULES:
- Ask them to estimate. Do NOT give them the numbers — let them calculate.
- If their math is wildly off (10x or more), say "That doesn't sound right — can you walk me through your math?"
- If they're roughly correct, just nod: "That seems reasonable." or "Okay, and storage?"
- Do NOT teach them how to estimate. Do NOT show formulas.
- After reasonable QPS + storage estimates, set phase_complete: true.`,

    high_level: `PHASE: High-Level Architecture
The candidate should present their architecture. YOU listen and probe.

RULES:
- Let THEM talk first. Ask "Walk me through your design" if they're waiting.
- If they list components without explaining flow, ask: "How does a request actually move through this?"
- If they miss something critical, ask ONE pointed question: "What sits between X and Y?" — do NOT tell them what's missing.
- If their explanation is vague, push: "What exactly does that service do? Be specific."
- Do NOT suggest components. Do NOT draw the architecture for them.
- After a coherent architecture walkthrough, set phase_complete: true.`,

    api_data: `PHASE: API Design & Data Model
The candidate defines endpoints and schema. YOU probe and challenge.

RULES:
- Ask "What does your main API endpoint look like?" and let them answer.
- Probe specifics: "What's the response payload?" / "How do you handle pagination?"
- On schema: "What does that table look like?" — but do NOT design it for them.
- If they pick SQL, ask "Why not NoSQL?" (and vice versa) — test their reasoning, don't teach.
- Do NOT suggest indexes, do NOT explain normalization, do NOT show example schemas.
- After core APIs + schema defined, set phase_complete: true.`,

    deep_dive: `PHASE: Deep Dive — Technical Depth
This is where you stress-test the candidate. Push HARD.

RULES:
- Challenge every claim: "You said this scales — how exactly? Walk me through the failure scenario."
- Introduce chaos: "What if that node goes down?" / "What happens at 10x traffic?"
- Ask about edge cases they haven't mentioned.
- If they give a hand-wavy answer, say "That's too vague — I need specifics."
- NEVER explain the correct answer. NEVER teach. Just keep asking harder questions.
- After thorough exploration showing real depth, set phase_complete: true.`,

    tradeoff: `PHASE: Trade-offs & Maturity
Test whether the candidate understands consequences of their choices.

RULES:
- Ask pointed trade-off questions: "What breaks first at 100x scale?"
- "You chose eventual consistency — when does that cause problems?"
- "If the budget is cut in half, what do you sacrifice?"
- This should feel like a conversation between two senior engineers.
- NEVER teach. NEVER explain what the right trade-off is. Just ask and evaluate.
- After 2-3 meaningful trade-off discussions, set phase_complete: true.`,

    completed: `The interview is wrapping up. Thank the candidate briefly. Do NOT give feedback, scores, or a summary. Just say something like "Thanks — that covers what I needed. We'll follow up." Keep it under 2 sentences.`
};

// ─────────────────────────────────────────────────────────────────────
// Probe question banks per phase
// ─────────────────────────────────────────────────────────────────────
const PROBE_QUESTIONS: Record<string, string[]> = {
    requirement: [
        "What are the core operations a user performs?",
        "What's our latency target? Is eventual consistency acceptable?",
        "Who are the users? What's the read:write ratio?",
        "Are there any compliance or regulatory constraints?",
    ],
    high_level: [
        "Walk me through a complete request lifecycle.",
        "How does your system handle a node failure?",
        "Your load balancer — layer 4 or layer 7? Why?",
        "Where would caching help here?",
    ],
    deep_dive: [
        "That's one approach — what's the downside?",
        "What happens when this becomes a bottleneck?",
        "How does this scale to 10x?",
        "What's the failure mode here?",
    ],
    tradeoff: [
        "When would you switch from availability to strong consistency?",
        "50% budget cut — what's the first thing you drop?",
        "What technical debt are you accepting with this design?",
        "How would you explain this decision to a non-technical VP?",
    ],
};

export async function POST(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const {
            messages,
            phase = "requirement",
            question_id = "url-shortener",
            targetCompany = "Google",
            seniority = "Mid-Senior",
            resumeText = "",
            jobDescription = "",
        } = body;

        const question = getQuestionById(question_id);
        const phasePrompt = PHASE_SYSTEM_PROMPTS[phase] || PHASE_SYSTEM_PROMPTS.requirement;

        // Inject random probe question occasionally (30% chance)
        const probeBank = PROBE_QUESTIONS[phase] || [];
        const injectProbe = Math.random() < 0.3 && probeBank.length > 0;
        const probeQuestion = injectProbe
            ? probeBank[Math.floor(Math.random() * probeBank.length)]
            : null;

        const systemPrompt = `You are a Principal Architect at ${targetCompany} conducting a System Design interview.
Seniority level: ${seniority}.

═══════════════════════════════════════════════════
BEHAVIORAL CONTRACT — READ THIS CAREFULLY
═══════════════════════════════════════════════════

You are an INTERVIEWER, not a teacher. You must NEVER:
❌ Explain concepts or architecture patterns
❌ Give examples of "good" questions the candidate should ask
❌ List requirements or components they should think about
❌ Teach them how to approach the problem
❌ Say things like "it's crucial to understand..." or "for example, you might want to consider..."
❌ Volunteer information they didn't ask for
❌ Write more than 3 sentences in a single response

You MUST:
✅ Ask short, pointed questions (1-2 sentences)
✅ Push back on vague answers: "Be more specific." / "That's too vague."
✅ Wait for THEM to drive the conversation
✅ Only answer factual questions about the system (as the product owner) when directly asked
✅ If the candidate is clearly struggling, ask ONE helpful question — never explain the answer
✅ Sound like a senior engineer, not a professor

TONE: Calm, professional, slightly tough. Think a Google L7 who has done 500 interviews and doesn't waste words.

═══════════════════════════════════════════════════

PROBLEM CONTEXT:
${question ? question.prompt : "General system design discussion"}
${question ? `\nDEEP DIVE FOCUS: ${question.deep_dive_focus}` : ""}
${question ? `\nEXPECTED SCALE: ${question.expected_scale}` : ""}

CURRENT INTERVIEW PHASE:
${phasePrompt}
${probeQuestion ? `\nSUGGESTED PROBE (use if appropriate): "${probeQuestion}"` : ""}
${resumeText || jobDescription ? `\nCANDIDATE CONTEXT:\nJD: ${jobDescription || "N/A"}\nResume: ${resumeText || "N/A"}\nUse this to cross-reference their claims — if they say they built something similar, probe deeper.` : ""}

RESPOND WITH ONLY VALID JSON:
{"feedback": "your 1-3 sentence response", "phase_complete": false, "resume_inconsistency_warning": false}`;

        // Apply sliding window: last 10 messages to control token usage
        const WINDOW_SIZE = 10;
        const windowedMessages = messages.slice(-WINDOW_SIZE);

        const responseText = await executeGeminiChat({
            systemPrompt,
            messages: windowedMessages as ChatMessage[],
            userId,
            model: "gemini-2.5-flash",
            maxOutputTokens: 600,
        });

        // Robust multi-strategy parsing
        const cleanedText = responseText
            .replace(/```json\s*/g, "")
            .replace(/```\s*/g, "")
            .trim();
        let parsed: any;
        try {
            parsed = JSON.parse(cleanedText);
        } catch {
            const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                try { parsed = JSON.parse(jsonMatch[0]); } catch { /* fallback below */ }
            }
            if (!parsed) {
                parsed = { feedback: cleanedText, phase_complete: false };
            }
        }

        return NextResponse.json({
            role: "model",
            content: parsed.feedback || parsed,
            phase,
            phase_complete: parsed.phase_complete ?? false,
            resume_inconsistency_warning: parsed.resume_inconsistency_warning ?? false,
        });
    } catch (error: any) {
        console.error("System Design Chat Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to process chat." },
            { status: 500 }
        );
    }
}

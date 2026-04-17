import { NextResponse } from "next/server";
import { SchemaType } from "@google/generative-ai";
import { executeGeminiChat, ChatMessage } from "@/lib/ai/gemini-chat";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { getQuestionById } from "@/lib/system-design-questions";
import { HireDecision, SystemDesignRubricScores } from "@/types";

export const maxDuration = 60;

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const {
            session_id,
            question_id,
            conversation,      // Full conversation history [{role, content, phase}]
            diagram,           // React Flow diagram {nodes: [{type, label, technologies}], edges: [{source, target}]}
            targetCompany = "Google",
            seniority = "Mid-Senior",
            duration_seconds = 0,
        } = body;

        const question = getQuestionById(question_id);

        // Build a conversation transcript for evaluation
        const filteredConvo = conversation
            .filter((m: any) => m.role !== "system")
            .slice(-30);
        const transcript = filteredConvo
            .map((m: any) => `[${m.phase?.toUpperCase() || "GENERAL"}] ${m.role === "user" ? "CANDIDATE" : "INTERVIEWER"}: ${m.content}`)
            .join("\n\n");

        // Build diagram description for AI
        let diagramDescription = "No architecture diagram was drawn.";
        if (diagram && diagram.nodes && diagram.nodes.length > 0) {
            const nodeList = diagram.nodes.map((n: any) => {
                const techStr = n.technologies?.length ? ` (${n.technologies.join(", ")})` : "";
                return `- ${n.label || n.type}${techStr}`;
            }).join("\n");
            const edgeList = diagram.edges?.map((e: any) => `- ${e.source} → ${e.target}`).join("\n") || "No connections drawn.";
            diagramDescription = `ARCHITECTURE DIAGRAM (${diagram.nodes.length} components, ${diagram.edges?.length || 0} connections):\n\nComponents:\n${nodeList}\n\nData Flow/Connections:\n${edgeList}`;
        }

        const systemPrompt = `You are a Senior Engineering Manager at ${targetCompany} performing a post-interview evaluation.
You have just completed a System Design interview with a ${seniority} candidate.

PROBLEM: ${question ? question.title : "System Design Interview"}
${question ? `PROBLEM STATEMENT: ${question.prompt}` : ""}
${question ? `DEEP DIVE FOCUS: ${question.deep_dive_focus}` : ""}

FULL INTERVIEW TRANSCRIPT:
${transcript || "No transcript available."}

${diagramDescription}

INTERVIEW DURATION: ${Math.round((duration_seconds || 0) / 60)} minutes

EVALUATION RUBRIC (score each 1-4):
1 = Poor/Missing  2 = Below expectations  3 = Meets expectations  4 = Exceeds expectations

CRITERIA:
1. requirement_gathering: Did they ask functional AND non-functional requirements? Did they define scope?
2. architecture_breadth: Did they cover all major components (LB, App Servers, DB, Cache, Queue, CDN)?
3. depth: Did they deeply explain chosen components with technical accuracy?
4. tradeoff_management: Did they articulate CAP theorem, consistency vs availability, cost vs performance?
5. communication: Did they think out loud, structure their answers, and lead the conversation?
6. scale_awareness: Did they estimate QPS/storage and let it drive design decisions?

HIRE DECISION GUIDE:
- strong_hire: total 20-24 (consistently exceeds expectations)
- hire: total 14-19 (meets most expectations, good potential)  
- no_hire: total 6-13 (significant gaps in multiple areas)

Be honest and calibrated. A ${seniority} candidate should score 3+ on most criteria to receive a hire recommendation.

YOU MUST RESPOND WITH ONLY VALID JSON in this exact format, nothing else:
{
  "scores": {
    "requirement_gathering": <1-4>,
    "architecture_breadth": <1-4>,
    "depth": <1-4>,
    "tradeoff_management": <1-4>,
    "communication": <1-4>,
    "scale_awareness": <1-4>
  },
  "hire_decision": "<strong_hire|hire|no_hire>",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "detailed_feedback": "2-3 paragraph narrative evaluation",
  "recommended_resources": ["resource 1", "resource 2"]
}`;

        const responseText = await executeGeminiChat({
            systemPrompt,
            messages: [{ role: "user", content: "Evaluate the interview. Respond ONLY with valid JSON, no markdown fences, no extra text." }] as ChatMessage[],
            userId,
            model: "gemini-2.5-flash",
            maxOutputTokens: 8000,
        });

        // ── Parse AI response ──────────────────────────────────────
        let evaluation: any;

        // Step 1: Clean markdown fences
        let text = responseText.trim();
        if (text.startsWith("```")) {
            text = text.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
        }

        // Step 2: Extract JSON object if there's surrounding text
        if (!text.startsWith("{")) {
            const match = text.match(/\{[\s\S]*\}/);
            if (match) text = match[0];
        }

        // Step 3: Try parse
        try {
            evaluation = JSON.parse(text);
        } catch (e: any) {
            console.error("Parse error:", e.message);
            console.error("Response length:", text.length);
            console.error("Last 100 chars:", text.substring(text.length - 100));

            // Step 4: Try to fix truncated JSON (missing closing brackets)
            let fixedText = text;
            // Count open/close braces and brackets
            const openBraces = (fixedText.match(/\{/g) || []).length;
            const closeBraces = (fixedText.match(/\}/g) || []).length;
            const openBrackets = (fixedText.match(/\[/g) || []).length;
            const closeBrackets = (fixedText.match(/\]/g) || []).length;

            // Remove trailing comma if present
            fixedText = fixedText.replace(/,\s*$/, "");
            // Remove incomplete string value (unfinished quote)
            fixedText = fixedText.replace(/,?\s*"[^"]*$/, "");

            // Add missing brackets and braces
            for (let i = 0; i < openBrackets - closeBrackets; i++) fixedText += "]";
            for (let i = 0; i < openBraces - closeBraces; i++) fixedText += "}";

            try {
                evaluation = JSON.parse(fixedText);
                console.log("Fixed truncated JSON successfully!");
            } catch (e2: any) {
                console.error("Fix attempt also failed:", e2.message);
                console.error("Fixed text last 200 chars:", fixedText.substring(fixedText.length - 200));
            }
        }

        // Step 5: If all parsing fails, use defaults
        if (!evaluation || !evaluation.scores) {
            console.error("All parsing failed. Full raw response:", responseText);
            evaluation = {
                scores: {
                    requirement_gathering: 2,
                    architecture_breadth: 2,
                    depth: 2,
                    tradeoff_management: 2,
                    communication: 2,
                    scale_awareness: 2,
                },
                hire_decision: "no_hire",
                strengths: ["Unable to fully evaluate — AI parsing error occurred"],
                improvements: ["Please retry the evaluation for accurate results"],
                detailed_feedback: "The evaluation could not be fully processed. Please try ending the interview again.",
                recommended_resources: ["System Design Interview — Alex Xu"],
            };
        }

        const scores: SystemDesignRubricScores = evaluation.scores;
        const total_score = Object.values(scores).reduce((sum: number, v: any) => sum + (Number(v) || 0), 0);
        const hire_decision: HireDecision = evaluation.hire_decision || "no_hire";

        // Save evaluation to Supabase (best-effort, non-fatal)
        if (session_id) {
            const { error } = await supabase.from("system_design_evaluations").insert({
                session_id,
                user_id: userId,
                question_id: question_id || "unknown",
                requirement_gathering_score: scores.requirement_gathering,
                architecture_breadth_score: scores.architecture_breadth,
                depth_score: scores.depth,
                tradeoff_management_score: scores.tradeoff_management,
                communication_score: scores.communication,
                scale_awareness_score: scores.scale_awareness,
                total_score,
                hire_decision,
                strengths: evaluation.strengths,
                improvements: evaluation.improvements,
                detailed_feedback: evaluation.detailed_feedback,
                recommended_resources: evaluation.recommended_resources,
                duration_seconds,
            });

            if (error) {
                console.error("Failed to save evaluation:", error);
            }

            // Update session as completed
            await supabase
                .from("system_design_sessions")
                .update({ phase: "completed", completed_at: new Date().toISOString() })
                .eq("id", session_id);
        }

        return NextResponse.json({
            session_id,
            question_id,
            scores,
            total_score,
            max_score: 24,
            hire_decision,
            strengths: evaluation.strengths,
            improvements: evaluation.improvements,
            detailed_feedback: evaluation.detailed_feedback,
            recommended_resources: evaluation.recommended_resources,
        });
    } catch (error: any) {
        console.error("Evaluate API Error:", error);
        return NextResponse.json({ error: error.message || "Evaluation failed." }, { status: 500 });
    }
}

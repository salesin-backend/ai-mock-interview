import { NextResponse } from "next/server";
import { z } from "zod";
import { scrubPII } from "@/lib/security/pii-scrubber";
import { createAppRateLimiter } from "@/lib/security/rate-limit";
import { logSecurityEvent } from "@/lib/security/audit-logger";
import { auth } from "@clerk/nextjs/server";
import { executeGeminiChat } from "@/lib/ai/gemini-chat";

// App-level limitation: 50 Copilot chats per user per day to prevent budget exhaustion
const chatRateLimiter = createAppRateLimiter(50, "1 d");

// Zod Schema to mitigate Prompt Injection and enforce tight boundaries
const CopilotChatSchema = z.object({
    messages: z.array(z.object({
        role: z.enum(["user", "model"]),
        content: z.string().max(2000, "Message is too long")
    })).max(20, "Too many messages in history"),
    codeSnippet: z.string().max(10000, "Code snippet too large").optional(),
    language: z.string().max(20).optional()
});

export async function POST(req: Request) {

    // 1. Strict CORS & Target Origin Validation
    const origin = req.headers.get("origin");
    const allowedOrigin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    if (process.env.NODE_ENV === "production" && origin && origin !== allowedOrigin) {
        void logSecurityEvent('cors_violation', null, { endpoint: "/api/copilot/chat", origin });
        return NextResponse.json({ error: "Forbidden: Invalid Origin" }, { status: 403 });
    }

    // 2. Defense-in-Depth Authentication (Explicit check prevents middleware bypass)
    const { userId } = await auth();
    if (!userId) {
        void logSecurityEvent('unauthorized_access', null, { endpoint: "/api/copilot/chat" });
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // App-Level Rate Limiting Check
    const identifier = userId;
    if (chatRateLimiter) {
        const { success } = await chatRateLimiter.limit(`copilot_${identifier}`);
        if (!success) {
            void logSecurityEvent('rate_limit_exceeded', userId, { endpoint: "/api/copilot/chat" });
            return NextResponse.json(
                { error: "Daily Copilot quota exceeded. Please try again tomorrow." },
                { status: 429 }
            );
        }
    }

    try {
        const body = await req.json();
        const parsed = CopilotChatSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json({ error: "Invalid request payload", details: parsed.error.issues }, { status: 400 });
        }

        const { messages, codeSnippet, language } = parsed.data;

        const scrubbedCode = scrubPII(codeSnippet || "// Empty", userId);
        const safeLanguage = scrubPII(language || "Unknown language", userId);

        const systemPrompt = `You are an AI Coding Copilot embedded directly into a candidate's interview IDE.
Your primary job is to assist with syntax, boilerplate, or explaining errors, much like GitHub Copilot Chat.
CRITICAL RULE: DO NOT solve the entire interview problem for them. Provide hints and partial snippets.
CRITICAL STRICT RULE: You must ONLY provide hints, syntax, and examples in the exact programming language currently selected by the user. Do not provide Python examples if the user is coding in Rust.
The candidate is currently writing in ${safeLanguage}.

Current Editor Context (if any):
\`\`\`${safeLanguage}
${scrubbedCode}
\`\`\`

Always be concise, professional, and focus on helping them arrive at the architectural solution themselves.`;

        const responseText = await executeGeminiChat({
            systemPrompt,
            messages,
            userId,
            maxOutputTokens: 800
        });

        return NextResponse.json({ response: responseText });
    } catch (error: Error | any) {
        console.error("Copilot Chat Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

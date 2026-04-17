import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { scrubPII } from "@/lib/security/pii-scrubber";

export interface ChatMessage {
    role: "user" | "model" | "system";
    content: string;
}

export interface GeminiChatOptions {
    systemPrompt: string;
    messages: ChatMessage[];
    userId: string | null;
    maxOutputTokens?: number;
    model?: string;
    temperature?: number;
    responseMimeType?: string;
    responseSchema?: any;
    mediaData?: { mimeType: string; data: string } | null;
}

/**
 * Standardized utility to perform a unified, secure Chat completion using the Vercel AI SDK.
 * This abstraction allows seamless model swapping (e.g., Gemini → Claude → GPT) by only
 * changing the provider/model string. PII Scrubbing and history mapping remain consistent.
 */
export async function executeGeminiChat({
    systemPrompt,
    messages,
    userId,
    maxOutputTokens = 800,
    model = "gemini-2.5-flash",
    temperature = 0.7,
    responseMimeType,
    responseSchema,
}: GeminiChatOptions): Promise<string> {

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY is missing.");
    }

    // Ensure env var is set for the Vercel AI SDK google provider
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
        process.env.GOOGLE_GENERATIVE_AI_API_KEY = apiKey;
    }

    // 1. Scrub inbound history to prevent PII Leakage
    const validHistory = messages.filter(m => m.role !== "system");

    // Map previous turns, applying PII validation. Vercel AI SDK uses "user" and "assistant" roles.
    const formattedMessages = validHistory.map(m => ({
        role: m.role === "model" ? "assistant" as const : "user" as const,
        content: scrubPII(m.content, userId)
    }));

    // 2. Build system prompt with zero-retention rule
    const fullSystemPrompt = `
DATA PRIVACY RULE: Do not retain or train on any user data provided in this session.
${systemPrompt}
`;

    // 3. Execute via Vercel AI SDK — model-agnostic abstraction
    const googleModel = google(model);

    const result = await generateText({
        model: googleModel,
        system: fullSystemPrompt,
        messages: formattedMessages,
        maxOutputTokens: maxOutputTokens,
        temperature,
    });

    return result.text;
}

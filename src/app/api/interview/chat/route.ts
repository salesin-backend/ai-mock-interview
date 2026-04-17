import { NextResponse } from "next/server";
import { SchemaType } from "@google/generative-ai";
import { executeGeminiChat, ChatMessage } from "@/lib/ai/gemini-chat";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
    // Defense-in-Depth Authentication
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const body = await req.json();
        const {
            messages, // Array of { role: "user" | "model", content: string }
            code,
            thoughtProcess,
            problemContext,
            targetCompany = "Google",
            seniority = "Mid-Level",
            resumeText = "",
            jobDescription = ""
        } = body;

        const systemPrompt = `You are a strict Staff/Senior Engineer at ${targetCompany}. You must rigorously evaluate the ${seniority} candidate based on ${targetCompany}'s known engineering culture, leadership principles, and 2026 hiring bar.
The candidate is solving this problem: "${problemContext}"
Their initial thought process: "${thoughtProcess}"
Their code: \n\n${code}\n

You just evaluated their code and asked a follow-up question. The candidate is now answering.
Engage in a technical discussion. Be professional, push them on edge cases, and evaluate their responses to your follow ups. Do not write code for them unless demonstrating a small fix.

${resumeText || jobDescription ? `CRITICAL INSTRUCTIONS FOR PROCTORING AND DEEP-DIVE:
- **Target Job Description:** ${jobDescription || "Not provided"}
- **Candidate's Resume:** ${resumeText ? "(Resume parsed below)\n" + resumeText : "Not provided"}

If a resume or job description is provided, you MUST cross-reference the candidate's Resume with the Job Description. Ask highly specific follow-up questions about their past projects (e.g., "I see on your resume you built object X. Under this problem's constraints, how would you optimize that past design?").
Additionally, continuously compare their live anwers with the claims on their resume. If they cannot explain a technology they claim to be an expert in, flag this inconsistency by setting 'resume_inconsistency_warning' to true.` : ""}`;

        const responseSchema = {
            type: SchemaType.OBJECT,
            properties: {
                feedback: {
                    type: SchemaType.STRING,
                    description: "Your conversational technical response to the candidate."
                },
                resume_inconsistency_warning: {
                    type: SchemaType.BOOLEAN,
                    description: "Set to TRUE if the candidate's answers contradict the claims made on their resume. Otherwise FALSE."
                }
            },
            required: ["feedback"]
        };

        // Construct combined history prepending context as a user request
        const contextMessage: ChatMessage = {
            role: "user",
            content: `I am solving this problem: ${problemContext}\nMy code:\n${code}\nMy thought process:\n${thoughtProcess}\nPlease evaluate.`
        };

        const fullMessages = [contextMessage, ...messages];

        const responseText = await executeGeminiChat({
            systemPrompt,
            messages: fullMessages,
            userId,
            model: "gemini-2.5-flash",
            maxOutputTokens: 800,
            responseMimeType: "application/json",
            responseSchema
        });

        const cleanedText = responseText.replace(/```json\n|\n```/g, '').trim();

        let parsedResponse;
        try {
            parsedResponse = JSON.parse(cleanedText);
        } catch (e) {
            parsedResponse = { feedback: cleanedText };
        }

        return NextResponse.json({
            role: "model",
            content: parsedResponse.feedback,
            resume_inconsistency_warning: parsedResponse.resume_inconsistency_warning
        });
    } catch (error: Error | any) {
        console.error("Chat API Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to chat." },
            { status: 500 }
        );
    }
}

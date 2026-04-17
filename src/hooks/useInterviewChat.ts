import { useState, useRef } from "react";
import { Message, CodeSnapshot, AIPromptLog, ProctoringEvent } from "@/types";
import { getLanguageFromPath } from "@/lib/utils/language-detect";

interface UseInterviewChatOptions {
    roomId: string;
    files: Record<string, string>;
    activeFile: string;
    thoughtProcess: string;
    problemContext: string;
    codeTimeline: CodeSnapshot[];
    candidateAIPrompts: AIPromptLog[];
    proctoringEvents: ProctoringEvent[];
    targetCompany?: string;
    targetRole?: string;
    seniorityLevel?: string;
    resumeText?: string;
    onError: (err: string) => void;
}

export function useInterviewChat({
    roomId,
    files,
    activeFile,
    thoughtProcess,
    problemContext,
    codeTimeline,
    candidateAIPrompts,
    proctoringEvents,
    targetCompany = "Google",
    targetRole = "Software Engineer",
    seniorityLevel = "Mid-Level",
    resumeText = "",
    onError
}: UseInterviewChatOptions) {
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [isChatting, setIsChatting] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [chatInput, setChatInput] = useState("");

    const handleEvaluate = async () => {
        if (isEvaluating) return;
        if (!thoughtProcess.trim()) {
            onError("Warning: Thought Process notes are empty. Please articulate your approach before submitting to the AI.");
            return;
        }

        setIsEvaluating(true);
        setMessages(prev => [...prev, { role: "system", content: "Submitting workspace to AI evaluator via n8n..." }]);

        try {
            const res = await fetch("/api/interview/evaluate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roomId,
                    files,
                    activeFile,
                    language: getLanguageFromPath(activeFile),
                    thoughtProcess,
                    problemContext,
                    targetCompany,
                    targetRole,
                    seniority: seniorityLevel,
                    resumeText,
                    codeTimeline,
                    messages: messages.filter(m => m.role !== "system"),
                    candidateAIPrompts,
                    proctoringEvents
                }),
            });
            const data = await res.json();

            if (res.status === 429) {
                onError(data.error || "Daily Evaluation quota exceeded. Please try again tomorrow.");
                setMessages(prev => [
                    ...prev.filter(m => m.role !== "system"),
                    { role: "system", content: "Evaluation rate limit exceeded." }
                ]);
                return;
            }

            if (res.ok) {
                setMessages(prev => [
                    ...prev.filter(m => m.role !== "system"),
                    {
                        role: "model",
                        content: data.feedback,
                        scores: data.scores,
                        followUpQuestion: data.followUpQuestion
                    }
                ]);

                // Save data for post-interview review dashboard
                localStorage.setItem(`interview_playback_${roomId}`, JSON.stringify({
                    codeTimeline,
                    candidateAIPrompts,
                    evaluation: data
                }));
            } else {
                setMessages(prev => [
                    ...prev.filter(m => m.role !== "system"),
                    { role: "system", content: `Error: ${data.error}` }
                ]);
            }
        } catch (e: any) {
            setMessages(prev => [
                ...prev.filter(m => m.role !== "system"),
                { role: "system", content: "Failed to reach AI evaluator." }
            ]);
        } finally {
            setIsEvaluating(false);
        }
    };

    const handleSendMessage = async () => {
        if (!chatInput.trim() || isChatting || messages.length === 0) return;

        const userMsg = chatInput;
        setChatInput("");
        const newMessages: Message[] = [...messages, { role: "user", content: userMsg }];
        setMessages(newMessages);
        setIsChatting(true);

        const activeCode = files[activeFile] || "";

        try {
            const res = await fetch("/api/interview/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages.map(m => ({ role: m.role, content: m.content })),
                    code: activeCode,
                    thoughtProcess,
                    problemContext,
                    targetCompany,
                    targetRole,
                    seniority: seniorityLevel,
                    resumeText
                })
            });
            const data = await res.json();
            if (res.ok) {
                setMessages(prev => [...prev, { role: "model", content: data.content }]);
            } else {
                setMessages(prev => [...prev, { role: "system", content: `API Error: ${data.error}` }]);
            }
        } catch (e: any) {
            setMessages(prev => [...prev, { role: "system", content: "Failed to send message." }]);
        } finally {
            setIsChatting(false);
        }
    };

    return {
        isEvaluating,
        isChatting,
        messages,
        setMessages,
        chatInput,
        setChatInput,
        handleEvaluate,
        handleSendMessage
    };
}

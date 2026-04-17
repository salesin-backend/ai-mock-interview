import { useState, useCallback } from "react";
import { Message, AIPromptLog } from "@/types";
import { getLanguageFromPath } from "@/lib/utils/language-detect";

interface UseCopilotOptions {
    files: Record<string, string>;
    activeFile: string;
    onResponseLog: (log: AIPromptLog) => void;
    onError: (err: string) => void;
    onDiffProposal: (proposal: { originalCode: string; suggestedCode: string }) => void;
}

/**
 * Extract the first fenced code block from a markdown response.
 * Returns null if no code block is found.
 */
function extractCodeBlock(text: string): string | null {
    const match = text.match(/```[\w]*\n([\s\S]*?)```/);
    return match ? match[1].trim() : null;
}

export function useCopilot({ files, activeFile, onResponseLog, onError, onDiffProposal }: UseCopilotOptions) {
    const [isCopilotOpen, setIsCopilotOpen] = useState(false);
    const [copilotMessages, setCopilotMessages] = useState<Message[]>([]);
    const [copilotInput, setCopilotInput] = useState("");
    const [isCopilotThinking, setIsCopilotThinking] = useState(false);

    const handleCopilotSubmit = useCallback(async () => {
        if (!copilotInput.trim() || isCopilotThinking) return;

        const userText = copilotInput.trim();
        setCopilotInput("");

        const newPromptLog: AIPromptLog = { timestamp: Date.now(), prompt: userText };

        const newMessages: Message[] = [...copilotMessages, { role: "user", content: userText }];
        setCopilotMessages(newMessages);
        setIsCopilotThinking(true);

        const activeCode = files[activeFile] || "";
        const language = getLanguageFromPath(activeFile);

        try {
            const res = await fetch("/api/copilot/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages,
                    codeSnippet: activeCode,
                    language
                })
            });
            const data = await res.json();

            if (res.status === 429) {
                onError(data.error || "Daily Copilot quota exceeded.");
                setCopilotMessages(prev => [...prev.slice(0, -1), { role: "system", content: "Rate limit exceeded." }]);
                return;
            }

            if (res.ok) {
                setCopilotMessages(prev => [...prev, { role: "model", content: data.response }]);
                newPromptLog.response = data.response;
                onResponseLog(newPromptLog);

                // If the response contains a code block, trigger inline diff view
                const codeBlock = extractCodeBlock(data.response);
                if (codeBlock && activeCode) {
                    onDiffProposal({
                        originalCode: activeCode,
                        suggestedCode: codeBlock,
                    });
                }
            } else {
                setCopilotMessages(prev => [...prev, { role: "system", content: `Error: ${data.error}` }]);
            }
        } catch (error) {
            setCopilotMessages(prev => [...prev, { role: "system", content: "Failed to reach Copilot." }]);
        } finally {
            setIsCopilotThinking(false);
        }
    }, [copilotInput, isCopilotThinking, copilotMessages, files, activeFile, onResponseLog, onError, onDiffProposal]);

    return {
        isCopilotOpen,
        setIsCopilotOpen,
        copilotMessages,
        copilotInput,
        setCopilotInput,
        isCopilotThinking,
        handleCopilotSubmit
    };
}

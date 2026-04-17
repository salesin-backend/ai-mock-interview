import React, { useRef, useEffect } from "react";
import { Message } from "@/types";
import { Bot, Send, Loader2 } from "lucide-react";

interface CopilotSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    messages: Message[];
    isThinking: boolean;
    input: string;
    setInput: (val: string) => void;
    onSubmit: () => void;
}

export default function CopilotSidebar({
    isOpen,
    onClose,
    messages,
    isThinking,
    input,
    setInput,
    onSubmit
}: CopilotSidebarProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    if (!isOpen) return null;

    return (
        <div className="w-80 border-l border-slate-700 bg-slate-900 flex flex-col shadow-[-5px_0_15px_rgba(0,0,0,0.5)] z-10 transition-all">
            <div className="p-3 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-800/50">
                <h3 className="font-semibold text-amber-400 flex items-center gap-2 text-sm">
                    <Bot size={16} /> Code Copilot
                </h3>
                <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4" ref={scrollRef}>
                <div className="bg-amber-500/10 border border-amber-500/20 p-2 rounded text-xs text-amber-200">
                    <strong>Pro Tip:</strong> You are allowed to use this assistant for boilerplate, syntax checks, or hints. Excessive reliance on it for core logic will lower your AI Fluency score.
                </div>

                {messages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        {msg.role === 'user' ? (
                            <div className="bg-blue-600 text-white px-3 py-2 rounded-xl rounded-tr-none text-xs max-w-[85%]">
                                {msg.content}
                            </div>
                        ) : (
                            <div className="bg-slate-800 border border-slate-700 text-slate-300 p-3 rounded-xl rounded-tl-none text-xs w-full whitespace-pre-wrap">
                                {msg.content}
                            </div>
                        )}
                    </div>
                ))}
                {isThinking && (
                    <div className="text-xs text-amber-500 animate-pulse flex items-center">
                        <Loader2 size={12} className="animate-spin mr-1" /> Copilot is thinking...
                    </div>
                )}
            </div>

            <div className="p-2 border-t border-slate-800 bg-slate-900 shrink-0">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
                        placeholder="Ask copilot about your code..."
                        className="w-full bg-slate-950 text-xs text-slate-200 pl-3 pr-8 py-2 rounded border border-slate-700 focus:outline-none focus:border-amber-500"
                    />
                    <button
                        onClick={onSubmit}
                        disabled={!input.trim() || isThinking}
                        className="absolute right-1 top-1 bottom-1 text-amber-500 disabled:opacity-30 p-1 hover:bg-slate-800 rounded"
                    >
                        <Send size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
}

"use client";

import React, { useRef, useEffect } from "react";
import {
    SystemDesignMessage,
    SystemDesignPhase,
    SYSTEM_DESIGN_PHASES,
} from "@/types";
import {
    Bot,
    Send,
    Loader2,
    ArrowRight,
    CheckCircle2,
    AlertTriangle,
    Flag,
} from "lucide-react";

interface SystemDesignChatPanelProps {
    messages: SystemDesignMessage[];
    isChatting: boolean;
    chatInput: string;
    setChatInput: (val: string) => void;
    handleSendMessage: () => void;
    currentPhase: SystemDesignPhase;
    onNextPhase: () => void;
    canAdvancePhase: boolean;   // true when AI signals phase_complete
    onEndInterview: () => void;
    isEvaluating: boolean;
    totalDurationSeconds: number;
}

const PHASE_COLORS: Record<SystemDesignPhase, string> = {
    requirement: "bg-blue-500",
    estimation: "bg-violet-500",
    high_level: "bg-indigo-500",
    api_data: "bg-cyan-500",
    deep_dive: "bg-orange-500",
    tradeoff: "bg-rose-500",
    completed: "bg-emerald-500",
};

const PHASE_TEXT_COLORS: Record<SystemDesignPhase, string> = {
    requirement: "text-blue-400",
    estimation: "text-violet-400",
    high_level: "text-indigo-400",
    api_data: "text-cyan-400",
    deep_dive: "text-orange-400",
    tradeoff: "text-rose-400",
    completed: "text-emerald-400",
};

function PhaseProgressBar({ currentPhase }: { currentPhase: SystemDesignPhase }) {
    const phases = SYSTEM_DESIGN_PHASES.filter(p => p.id !== "completed");
    const currentIdx = phases.findIndex(p => p.id === currentPhase);

    return (
        <div className="w-full mb-4">
            <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Interview Phase</span>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${PHASE_TEXT_COLORS[currentPhase]}`}>
                    {SYSTEM_DESIGN_PHASES.find(p => p.id === currentPhase)?.label}
                </span>
            </div>
            <div className="flex gap-1">
                {phases.map((phase, idx) => (
                    <div
                        key={phase.id}
                        title={phase.label}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${idx < currentIdx
                                ? "bg-emerald-500"
                                : idx === currentIdx
                                    ? PHASE_COLORS[currentPhase]
                                    : "bg-slate-800"
                            }`}
                    />
                ))}
            </div>
        </div>
    );
}

function formatDuration(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function SystemDesignChatPanel({
    messages,
    isChatting,
    chatInput,
    setChatInput,
    handleSendMessage,
    currentPhase,
    onNextPhase,
    canAdvancePhase,
    onEndInterview,
    isEvaluating,
    totalDurationSeconds,
}: SystemDesignChatPanelProps) {
    const chatScrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
    }, [messages]);

    const isCompleted = currentPhase === "completed";
    const inputDisabled = isChatting || isCompleted || isEvaluating;

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="shrink-0 p-4 border-b border-slate-800">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-600/20 border border-indigo-500/50 flex items-center justify-center shrink-0">
                            <Bot className="text-indigo-400" size={20} />
                        </div>
                        <div>
                            <h2 className="text-slate-100 font-bold text-base leading-tight">Principal Architect</h2>
                            <span className="text-[10px] text-indigo-400/80 font-medium uppercase tracking-wider">System Design Interview</span>
                        </div>
                    </div>
                    {/* Duration */}
                    <div className="flex items-center gap-2 bg-slate-800/60 px-2.5 py-1 rounded-lg border border-slate-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                        <span className="text-slate-300 font-mono text-xs">{formatDuration(totalDurationSeconds)}</span>
                    </div>
                </div>
                <PhaseProgressBar currentPhase={currentPhase} />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 p-4 pr-2" ref={chatScrollRef}>
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-3">
                        <Bot size={44} className="opacity-15" />
                        <p className="text-center text-sm px-4">Starting your System Design interview session...</p>
                    </div>
                ) : (
                    messages.map((msg, i) => (
                        <div key={i} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                            {msg.role === "system" && (
                                <div className="text-xs text-amber-500 italic flex items-center bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
                                    <Loader2 size={12} className="animate-spin mr-2" />
                                    {msg.content}
                                </div>
                            )}
                            {msg.role === "user" && (
                                <div className="flex flex-col items-end gap-1 max-w-[87%]">
                                    {msg.phase && (
                                        <span className={`text-[9px] font-semibold uppercase tracking-wider ${PHASE_TEXT_COLORS[msg.phase]}`}>
                                            {SYSTEM_DESIGN_PHASES.find(p => p.id === msg.phase)?.label}
                                        </span>
                                    )}
                                    <div className="bg-indigo-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-none text-sm whitespace-pre-wrap shadow-lg">
                                        {msg.content}
                                    </div>
                                </div>
                            )}
                            {msg.role === "model" && (
                                <div className="bg-slate-800 border border-slate-700 text-slate-200 p-4 rounded-xl text-sm w-full space-y-3 shadow-lg flex flex-col items-start relative">
                                    <div className="absolute -top-3 -left-3 bg-slate-700 border border-slate-600 p-1.5 rounded-full shadow-md text-indigo-400">
                                        <Bot size={15} />
                                    </div>
                                    <p className="whitespace-pre-wrap leading-relaxed text-slate-300 pt-1">
                                        {msg.content}
                                    </p>
                                    {/* Resume warning */}
                                    {msg.resume_inconsistency_warning && (
                                        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 w-full">
                                            <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                                            <span className="text-xs text-amber-400">Possible inconsistency with resume claims detected</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))
                )}
                {isChatting && (
                    <div className="flex items-start">
                        <div className="bg-slate-800 border border-slate-700 p-3 rounded-xl flex items-center space-x-2">
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" />
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="shrink-0 p-4 border-t border-slate-800 space-y-2">
                {/* Phase advance / end buttons */}
                {!isCompleted && (
                    <div className="flex gap-2">
                        {canAdvancePhase && (
                            <button
                                onClick={onNextPhase}
                                disabled={isChatting}
                                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 text-xs font-semibold transition-all disabled:opacity-50"
                            >
                                <CheckCircle2 size={13} />
                                Next Phase
                                <ArrowRight size={13} />
                            </button>
                        )}
                        <button
                            onClick={onEndInterview}
                            disabled={isChatting || isEvaluating || messages.length < 4}
                            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-rose-600/10 hover:bg-rose-600/20 border border-rose-500/30 text-rose-400 text-xs font-semibold transition-all disabled:opacity-50"
                        >
                            <Flag size={12} />
                            {isEvaluating ? "Evaluating..." : "End Interview"}
                        </button>
                    </div>
                )}

                {/* Chat input */}
                {!isCompleted && (
                    <div className="bg-slate-900 focus-within:bg-slate-800/80 transition-colors p-2 rounded-xl border border-slate-700 focus-within:border-indigo-500 flex items-center space-x-2">
                        <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && !inputDisabled && handleSendMessage()}
                            placeholder={
                                currentPhase === "requirement"
                                    ? "Ask clarifying questions..."
                                    : currentPhase === "estimation"
                                        ? "Describe your scale estimates..."
                                        : currentPhase === "deep_dive"
                                            ? "Explain your technical choices..."
                                            : "Discuss your architecture..."
                            }
                            disabled={inputDisabled}
                            className="flex-1 bg-transparent text-sm text-slate-200 px-3 py-2 outline-none placeholder-slate-500 disabled:opacity-50"
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={!chatInput.trim() || inputDisabled}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-lg disabled:opacity-50 transition-all hover:shadow-lg hover:shadow-indigo-500/20 active:scale-95"
                        >
                            <Send size={15} />
                        </button>
                    </div>
                )}

                {isCompleted && (
                    <div className="text-center py-2">
                        <span className="text-emerald-400 text-sm font-semibold flex items-center justify-center gap-2">
                            <CheckCircle2 size={16} />
                            Interview Complete — Results Generated
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

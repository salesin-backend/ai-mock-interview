"use client";

import React, { useRef, useEffect } from "react";
import { Message, AIFluencyScores } from "@/types";
import { Bot, Send, Loader2, Sparkles, Brain } from "lucide-react";

interface InterviewChatPanelProps {
    problemContext: string;
    messages: Message[];
    isChatting: boolean;
    chatInput: string;
    setChatInput: (val: string) => void;
    handleSendMessage: () => void;
}

function AIFluencyCard({ scores }: { scores: AIFluencyScores }) {
    const dimensions = [
        { label: "Prompt Engineering", value: scores.prompt_engineering_score, weight: "25%", color: "bg-purple-500" },
        { label: "Critical Evaluation", value: scores.critical_evaluation_score, weight: "25%", color: "bg-blue-500" },
        { label: "Integration Quality", value: scores.integration_quality, weight: "20%", color: "bg-cyan-500" },
        { label: "Independence", value: scores.independence_score, weight: "15%", color: "bg-emerald-500" },
        { label: "Communication", value: scores.communication_score, weight: "15%", color: "bg-amber-500" },
    ];

    const weightedTotal = Math.round(
        scores.prompt_engineering_score * 0.25 +
        scores.critical_evaluation_score * 0.25 +
        scores.integration_quality * 0.20 +
        scores.independence_score * 0.15 +
        scores.communication_score * 0.15
    );

    return (
        <div className="bg-slate-900/50 rounded-lg p-3 w-full border border-purple-500/20 mt-2">
            <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-purple-400 flex items-center gap-1">
                    <Brain size={12} />
                    AI FLUENCY ASSESSMENT
                </h4>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${weightedTotal >= 70 ? "bg-emerald-500/20 text-emerald-400" :
                        weightedTotal >= 40 ? "bg-amber-500/20 text-amber-400" :
                            "bg-red-500/20 text-red-400"
                    }`}>
                    {weightedTotal}/100
                </span>
            </div>
            <div className="space-y-1.5">
                {dimensions.map(dim => (
                    <div key={dim.label} className="flex items-center gap-2">
                        <span className="text-slate-500 text-[10px] w-28 truncate" title={`${dim.label} (${dim.weight})`}>
                            {dim.label}
                        </span>
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                                className={`h-full ${dim.color} rounded-full transition-all duration-700`}
                                style={{ width: `${dim.value}%` }}
                            />
                        </div>
                        <span className="text-slate-400 font-mono text-[10px] w-6 text-right">
                            {dim.value}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function InterviewChatPanel({
    problemContext,
    messages,
    isChatting,
    chatInput,
    setChatInput,
    handleSendMessage
}: InterviewChatPanelProps) {
    const chatScrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="flex flex-col space-y-4 h-full">
            <div className="bg-blue-900/20 shrink-0 text-blue-200 border border-blue-900 rounded p-3 text-sm leading-relaxed shadow-inner">
                <h3 className="font-bold text-blue-300 mb-2">Problem Context</h3>
                <p className="whitespace-pre-wrap text-xs">{problemContext}</p>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2" ref={chatScrollRef}>
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-3">
                        <Bot size={48} className="opacity-20" />
                        <p className="text-center text-sm px-4">Submit your workspace to receive feedback and follow-up questions from the AI Senior Engineer.</p>
                    </div>
                ) : (
                    messages.map((msg, i) => (
                        <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                            {msg.role === 'system' && (
                                <div className="text-xs text-amber-500 italic flex items-center bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20">
                                    <Loader2 size={12} className="animate-spin mr-2" />
                                    {msg.content}
                                </div>
                            )}
                            {msg.role === 'user' && (
                                <div className="bg-blue-600 text-white px-4 py-2 rounded-2xl rounded-tr-none text-sm max-w-[85%] whitespace-pre-wrap">
                                    {msg.content}
                                </div>
                            )}
                            {msg.role === 'model' && (
                                <div className="bg-slate-800 border border-slate-700 text-slate-200 p-4 rounded-xl text-sm w-full space-y-4 shadow-lg flex flex-col items-start relative">
                                    <div className="absolute -top-3 -left-3 bg-indigo-500 p-1.5 rounded-full shadow-md text-white">
                                        <Bot size={16} />
                                    </div>
                                    <p className="whitespace-pre-wrap leading-relaxed text-slate-300">
                                        {msg.content}
                                    </p>

                                    {/* Technical Scorecard */}
                                    {msg.scores && (
                                        <div className="bg-slate-900/50 rounded-lg p-3 w-full border border-slate-700/50">
                                            <h4 className="text-xs font-semibold text-slate-400 mb-2 tracking-wider flex items-center">
                                                <Sparkles size={12} className="mr-1 text-yellow-400" />
                                                TECHNICAL SCORES
                                            </h4>
                                            <div className="grid grid-cols-2 gap-2 text-xs">
                                                <div className="flex justify-between bg-slate-800 px-2 py-1 rounded">
                                                    <span className="text-slate-400">Correctness</span>
                                                    <span className="font-bold text-emerald-400">{msg.scores.codeCorrectness}/10</span>
                                                </div>
                                                <div className="flex justify-between bg-slate-800 px-2 py-1 rounded">
                                                    <span className="text-slate-400">Complexity</span>
                                                    <span className="font-bold text-emerald-400">{msg.scores.complexity}/10</span>
                                                </div>
                                                <div className="flex justify-between bg-slate-800 px-2 py-1 rounded">
                                                    <span className="text-slate-400">Trade-offs</span>
                                                    <span className="font-bold text-blue-400">{msg.scores.tradeOffArticulation}/10</span>
                                                </div>
                                                <div className="flex justify-between bg-slate-800 px-2 py-1 rounded">
                                                    <span className="text-slate-400">Clarity</span>
                                                    <span className="font-bold text-blue-400">{msg.scores.reasoningClarity}/10</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* 5D AI Fluency Rubric */}
                                    {msg.scores?.aiFluency && (
                                        <AIFluencyCard scores={msg.scores.aiFluency} />
                                    )}

                                    {/* Follow Up Question */}
                                    {msg.followUpQuestion && (
                                        <div className="bg-indigo-900/30 border-l-4 border-indigo-500 p-3 w-full rounded-r-lg">
                                            <span className="text-xs font-bold text-indigo-300 uppercase block mb-1">Senior Engineer Follow Up</span>
                                            <span className="font-medium text-slate-200">{msg.followUpQuestion}</span>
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
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></span>
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                    </div>
                )}
            </div>

            <div className="shrink-0 mt-auto bg-slate-900 p-2 rounded-lg border border-slate-700 flex items-center space-x-2">
                <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Reply to the follow up question..."
                    disabled={messages.length === 0 || isChatting}
                    className="flex-1 bg-slate-950 text-sm text-slate-200 px-3 py-2 rounded-md outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500 disabled:opacity-50"
                />
                <button
                    onClick={handleSendMessage}
                    disabled={!chatInput.trim() || isChatting || messages.length === 0}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-md disabled:opacity-50 transition-colors"
                >
                    <Send size={16} />
                </button>
            </div>
        </div>
    );
}

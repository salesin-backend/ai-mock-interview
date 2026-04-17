"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { vscodeDark } from "@uiw/codemirror-theme-vscode";
import { Play, Pause, SkipBack, SkipForward, ArrowLeft, Terminal, Bot, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

type CodeSnapshot = { timestamp: number; code: string };
type AIPromptLog = { timestamp: number; prompt: string; response?: string };

type PlaybackData = {
    codeTimeline: CodeSnapshot[];
    candidateAIPrompts: AIPromptLog[];
    evaluation: any;
};

export default function ReviewDashboard() {
    const params = useParams();
    const router = useRouter();
    const roomId = params?.roomId as string;

    const [data, setData] = useState<PlaybackData | null>(null);
    const [currentStep, setCurrentStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const playIntervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const rawData = localStorage.getItem(`interview_playback_${roomId}`);
        if (rawData) {
            try {
                setData(JSON.parse(rawData));
            } catch (e) {
                console.error("Failed to parse playback data");
            }
        }
    }, [roomId]);

    useEffect(() => {
        if (isPlaying) {
            playIntervalRef.current = setInterval(() => {
                setCurrentStep(prev => {
                    if (!data || prev >= data.codeTimeline.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 1000); // 1-second step for playback
        } else if (playIntervalRef.current) {
            clearInterval(playIntervalRef.current);
        }

        return () => {
            if (playIntervalRef.current) clearInterval(playIntervalRef.current);
        };
    }, [isPlaying, data]);

    if (!data) {
        return (
            <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center text-slate-300">
                <div className="animate-pulse flex flex-col items-center">
                    <Terminal size={48} className="text-slate-600 mb-4" />
                    <h2 className="text-xl">Loading Playback Data...</h2>
                    <p className="text-sm text-slate-500 mt-2">Or no data found for this room.</p>
                </div>
                <button
                    onClick={() => router.push("/")}
                    className="mt-8 text-indigo-400 hover:text-indigo-300 flex items-center gap-2"
                >
                    <ArrowLeft size={16} /> Back to Dashboard
                </button>
            </div>
        );
    }

    const currentCode = data.codeTimeline.length > 0 ? data.codeTimeline[currentStep].code : "// No code recorded";
    const totalSteps = Math.max(0, data.codeTimeline.length - 1);

    // Formatting timestamp
    const startTime = data.codeTimeline.length > 0 ? data.codeTimeline[0].timestamp : 0;
    const currentTime = data.codeTimeline.length > 0 ? data.codeTimeline[currentStep].timestamp : 0;
    const elapsedSeconds = Math.floor((currentTime - startTime) / 1000);

    return (
        <div className="flex h-screen w-full bg-[#0d1117] text-slate-200 overflow-hidden font-sans">
            <div className="flex-[6] flex flex-col border-r border-slate-800 relative">
                <div className="bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between shadow-md z-10">
                    <div className="flex items-center gap-3">
                        <button onClick={() => window.close()} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                        <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" />
                            Code Playback
                        </h1>
                        <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded border border-slate-700">
                            {Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, '0')} elapsed
                        </span>
                    </div>
                </div>

                <div className="flex-1 relative bg-[#1e1e1e]">
                    <CodeMirror
                        value={currentCode}
                        height="100%"
                        theme={vscodeDark}
                        extensions={[javascript({ jsx: true })]}
                        readOnly={true}
                        className="h-full w-full text-sm custom-scrollbar"
                    />
                </div>

                <div className="bg-slate-900 border-t border-slate-800 p-6 shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.5)] z-10">
                    <div className="flex items-center gap-4 max-w-4xl mx-auto">
                        <button
                            onClick={() => { setIsPlaying(false); setCurrentStep(0); }}
                            className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                        >
                            <SkipBack size={20} />
                        </button>
                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-full shadow-lg shadow-indigo-900/50 transition-transform active:scale-95"
                        >
                            {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
                        </button>
                        <button
                            onClick={() => { setIsPlaying(false); setCurrentStep(totalSteps); }}
                            className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                        >
                            <SkipForward size={20} />
                        </button>

                        <div className="flex-1 flex items-center gap-4 ml-4">
                            <span className="text-xs font-mono text-slate-500 w-12 text-right">Step {currentStep}</span>
                            <input
                                type="range"
                                min="0"
                                max={totalSteps}
                                value={currentStep}
                                onChange={(e) => {
                                    setIsPlaying(false);
                                    setCurrentStep(parseInt(e.target.value));
                                }}
                                className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                            <span className="text-xs font-mono text-slate-500 w-12">{totalSteps}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-[4] flex flex-col bg-slate-950 p-6 overflow-y-auto custom-scrollbar shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.5)] z-10 relative">
                <h2 className="text-2xl font-bold text-white mb-6 border-b border-slate-800 pb-4 flex items-center gap-3">
                    <CheckCircle2 className="text-emerald-500" size={28} />
                    Interview Evaluation
                </h2>

                {data.evaluation?.scores && (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 shadow-md">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Competency Scores</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {Object.entries(data.evaluation.scores).map(([key, value]) => (
                                <div key={key} className="bg-slate-950 p-3 rounded-lg border border-slate-800/50">
                                    <div className="text-xs text-slate-500 capitalize mb-1">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                                    <div className="flex items-end gap-2">
                                        <span className={`text-2xl font-bold ${Number(value) >= 8 || Number(value) >= 80 ? 'text-emerald-400' : Number(value) >= 5 || Number(value) >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                                            {String(value)}
                                        </span>
                                        <span className="text-xs text-slate-500 mb-1">/ {key.includes('score') ? '100' : '10'}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {data.evaluation?.vibe_coding_warning && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 flex items-start gap-3">
                        <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
                        <div>
                            <h4 className="text-red-400 font-bold text-sm">Vibe Coding Detected</h4>
                            <p className="text-slate-300 text-xs mt-1 leading-relaxed">
                                The candidate exhibits signs of heavily relying on the AI Assistant for exact solutions rather than using it for hints and structural guidance.
                            </p>
                        </div>
                    </div>
                )}

                <div className="space-y-6">
                    <div>
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Senior Engineer Feedback</h3>
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                            {data.evaluation?.feedback || "No feedback provided."}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Follow-up Question</h3>
                        <div className="bg-indigo-500/10 p-4 rounded-xl border border-indigo-500/20 text-sm text-indigo-300 font-medium leading-relaxed">
                            {data.evaluation?.followUpQuestion || "N/A"}
                        </div>
                    </div>

                    {data.candidateAIPrompts && data.candidateAIPrompts.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Bot size={16} /> AI Assistant Logs
                            </h3>
                            <div className="space-y-3">
                                {data.candidateAIPrompts.map((log, i) => (
                                    <div key={i} className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm">
                                        <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                                            <Clock size={12} />
                                            <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <p className="text-slate-300 mb-2 border-l-2 border-indigo-500 pl-2">
                                            <span className="text-indigo-400 font-medium">Candidate:</span> {log.prompt}
                                        </p>
                                        {log.response && (
                                            <p className="text-slate-400 border-l-2 border-slate-700 pl-2">
                                                <span className="text-slate-500 font-medium">Assistant:</span> {log.response}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

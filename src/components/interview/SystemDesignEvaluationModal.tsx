"use client";

import React from "react";
import { SystemDesignEvaluation, SystemDesignRubricScores, HireDecision } from "@/types";
import {
    CheckCircle2,
    XCircle,
    Minus,
    TrendingUp,
    TrendingDown,
    BookOpen,
    X,
} from "lucide-react";

interface SystemDesignEvaluationModalProps {
    evaluation: SystemDesignEvaluation;
    onClose: () => void;
}

const HIRE_CONFIG: Record<HireDecision, { label: string; color: string; bg: string; border: string; Icon: any }> = {
    strong_hire: {
        label: "Strong Hire ✓",
        color: "text-emerald-300",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/40",
        Icon: CheckCircle2,
    },
    hire: {
        label: "Hire",
        color: "text-blue-300",
        bg: "bg-blue-500/10",
        border: "border-blue-500/40",
        Icon: Minus,
    },
    no_hire: {
        label: "No Hire",
        color: "text-rose-300",
        bg: "bg-rose-500/10",
        border: "border-rose-500/40",
        Icon: XCircle,
    },
};

const SCORE_CRITERIA: { key: keyof SystemDesignRubricScores; label: string; weight: string }[] = [
    { key: "requirement_gathering", label: "Requirements", weight: "20%" },
    { key: "architecture_breadth", label: "Architecture", weight: "20%" },
    { key: "depth", label: "Technical Depth", weight: "20%" },
    { key: "tradeoff_management", label: "Trade-offs", weight: "15%" },
    { key: "communication", label: "Communication", weight: "15%" },
    { key: "scale_awareness", label: "Scale Awareness", weight: "10%" },
];

function ScoreBar({ score, max = 4 }: { score: number; max?: number }) {
    const pct = (score / max) * 100;
    const color =
        score >= 4 ? "bg-emerald-500" :
            score >= 3 ? "bg-blue-500" :
                score >= 2 ? "bg-amber-500" :
                    "bg-rose-500";

    return (
        <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                    className={`h-full ${color} rounded-full transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className={`font-mono text-sm font-bold w-8 text-right ${score >= 4 ? "text-emerald-400" :
                    score >= 3 ? "text-blue-400" :
                        score >= 2 ? "text-amber-400" :
                            "text-rose-400"
                }`}>
                {score}/4
            </span>
        </div>
    );
}

export default function SystemDesignEvaluationModal({
    evaluation,
    onClose,
}: SystemDesignEvaluationModalProps) {
    const hireConfig = HIRE_CONFIG[evaluation.hire_decision];
    const HireIcon = hireConfig.Icon;
    const scorePct = Math.round((evaluation.total_score / 24) * 100);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">

                {/* Header */}
                <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-5 flex items-center justify-between rounded-t-2xl">
                    <div>
                        <h2 className="text-slate-100 font-bold text-xl">Interview Results</h2>
                        <p className="text-slate-400 text-sm mt-0.5">System Design Evaluation Report</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Hire Decision + Score Ring */}
                    <div className="flex items-center gap-6">
                        {/* Circular score */}
                        <div className="relative w-24 h-24 shrink-0">
                            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                                <circle cx="50" cy="50" r="42" fill="none" stroke="#1e293b" strokeWidth="10" />
                                <circle
                                    cx="50" cy="50" r="42" fill="none"
                                    stroke={
                                        evaluation.hire_decision === "strong_hire" ? "#10b981" :
                                            evaluation.hire_decision === "hire" ? "#3b82f6" : "#f43f5e"
                                    }
                                    strokeWidth="10"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 42}`}
                                    strokeDashoffset={`${2 * Math.PI * 42 * (1 - scorePct / 100)}`}
                                    className="transition-all duration-1000"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-bold text-slate-100">{evaluation.total_score}</span>
                                <span className="text-[10px] text-slate-500">/24</span>
                            </div>
                        </div>

                        {/* Hire decision */}
                        <div className="flex-1">
                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border ${hireConfig.bg} ${hireConfig.border} mb-3`}>
                                <HireIcon size={18} className={hireConfig.color} />
                                <span className={`font-bold text-lg ${hireConfig.color}`}>{hireConfig.label}</span>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
                                {evaluation.detailed_feedback.split("\n")[0]}
                            </p>
                        </div>
                    </div>

                    {/* Rubric Scores */}
                    <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-4">
                        <h3 className="text-slate-300 font-semibold text-sm mb-4 uppercase tracking-wider">
                            Evaluation Criteria
                        </h3>
                        <div className="space-y-3">
                            {SCORE_CRITERIA.map(({ key, label, weight }) => (
                                <div key={key} className="grid grid-cols-[1fr_auto] gap-4 items-center">
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-slate-300 text-sm">{label}</span>
                                            <span className="text-slate-500 text-[10px]">{weight}</span>
                                        </div>
                                        <ScoreBar score={evaluation.scores[key]} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Strengths + Improvements */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                            <h3 className="flex items-center gap-2 text-emerald-400 font-semibold text-sm mb-3">
                                <TrendingUp size={15} />
                                Strengths
                            </h3>
                            <ul className="space-y-2">
                                {evaluation.strengths.map((s, i) => (
                                    <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                                        <span className="text-emerald-500 mt-0.5 shrink-0">▸</span>
                                        {s}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4">
                            <h3 className="flex items-center gap-2 text-rose-400 font-semibold text-sm mb-3">
                                <TrendingDown size={15} />
                                Areas to Improve
                            </h3>
                            <ul className="space-y-2">
                                {evaluation.improvements.map((s, i) => (
                                    <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                                        <span className="text-rose-500 mt-0.5 shrink-0">▸</span>
                                        {s}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Detailed Feedback */}
                    <div className="bg-slate-800/40 rounded-xl border border-slate-700/40 p-4">
                        <h3 className="text-slate-300 font-semibold text-sm mb-3">Detailed Feedback</h3>
                        <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
                            {evaluation.detailed_feedback}
                        </p>
                    </div>

                    {/* Recommended Resources */}
                    {evaluation.recommended_resources?.length > 0 && (
                        <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">
                            <h3 className="flex items-center gap-2 text-blue-400 font-semibold text-sm mb-3">
                                <BookOpen size={15} />
                                Recommended Study Resources
                            </h3>
                            <ul className="space-y-2">
                                {evaluation.recommended_resources.map((r, i) => (
                                    <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                                        <span className="text-blue-500 mt-0.5 shrink-0">{i + 1}.</span>
                                        {r}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.99]"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

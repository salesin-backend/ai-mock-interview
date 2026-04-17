"use client";

import React from "react";
import { Shield, Eye, EyeOff, FileCode } from "lucide-react";
import InterviewTimer from "./InterviewTimer";
import type { ProctoringEvent } from "@/types";

interface InterviewHeaderBarProps {
    scenarioTitle: string;
    durationMinutes: number;
    startTime: number;
    trustScore: number;
    proctoringEvents: ProctoringEvent[];
    onTimeUp: () => void;
}

export default function InterviewHeaderBar({
    scenarioTitle,
    durationMinutes,
    startTime,
    trustScore,
    proctoringEvents,
    onTimeUp,
}: InterviewHeaderBarProps) {
    const focusLossCount = proctoringEvents.filter(
        e => e.type === "tab_switch_warning" || e.type === "loss_of_focus_warning"
    ).length;

    let focusStatus = { label: "Active", color: "text-emerald-400", bg: "bg-emerald-500/10", icon: Eye };
    if (focusLossCount >= 5) {
        focusStatus = { label: `Critical (${focusLossCount})`, color: "text-red-400", bg: "bg-red-500/10", icon: EyeOff };
    } else if (focusLossCount >= 2) {
        focusStatus = { label: `Warning (${focusLossCount})`, color: "text-amber-400", bg: "bg-amber-500/10", icon: EyeOff };
    }

    const FocusIcon = focusStatus.icon;

    return (
        <div className="flex items-center justify-between px-4 py-2 bg-[#0f0f1a] border-b border-slate-800/80 shrink-0">
            {/* Left: Timer */}
            <div className="flex items-center gap-3">
                {startTime > 0 && (
                    <InterviewTimer
                        durationMinutes={durationMinutes}
                        startTime={startTime}
                        onTimeUp={onTimeUp}
                    />
                )}
            </div>

            {/* Center: Scenario Title */}
            <div className="flex items-center gap-2 text-xs text-slate-400">
                <FileCode size={14} className="text-slate-500" />
                <span className="font-medium truncate max-w-[300px]">{scenarioTitle}</span>
            </div>

            {/* Right: Trust + Focus */}
            <div className="flex items-center gap-3">
                {/* Trust Score */}
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${trustScore >= 80 ? "bg-emerald-500/10 text-emerald-400" :
                        trustScore >= 50 ? "bg-amber-500/10 text-amber-400" :
                            "bg-red-500/10 text-red-400"
                    }`}>
                    <Shield size={12} />
                    <span>Trust: {trustScore}%</span>
                </div>

                {/* Focus Status */}
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${focusStatus.bg} ${focusStatus.color}`}>
                    <FocusIcon size={12} />
                    <span>Focus: {focusStatus.label}</span>
                </div>
            </div>
        </div>
    );
}

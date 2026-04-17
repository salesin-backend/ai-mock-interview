"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Timer, AlertTriangle } from "lucide-react";

interface InterviewTimerProps {
    durationMinutes: number;
    onTimeUp: () => void;
    startTime: number;       // Date.now() when interview started
}

function formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function InterviewTimer({ durationMinutes, onTimeUp, startTime }: InterviewTimerProps) {
    const [remainingSeconds, setRemainingSeconds] = useState(durationMinutes * 60);
    const hasTriggeredRef = useRef(false);

    useEffect(() => {
        if (!startTime) return;

        const interval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const remaining = Math.max(0, durationMinutes * 60 - elapsed);
            setRemainingSeconds(remaining);

            if (remaining === 0 && !hasTriggeredRef.current) {
                hasTriggeredRef.current = true;
                onTimeUp();
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [startTime, durationMinutes, onTimeUp]);

    const totalDuration = durationMinutes * 60;
    const minutesLeft = remainingSeconds / 60;
    const progressPercent = ((totalDuration - remainingSeconds) / totalDuration) * 100;

    // Color states
    let colorClass = "text-emerald-400";
    let bgClass = "bg-emerald-500/10 border-emerald-500/30";
    let pulseClass = "";

    if (minutesLeft <= 5) {
        colorClass = "text-red-400";
        bgClass = "bg-red-500/10 border-red-500/30";
        pulseClass = "animate-pulse";
    } else if (minutesLeft <= 10) {
        colorClass = "text-amber-400";
        bgClass = "bg-amber-500/10 border-amber-500/30";
        pulseClass = "";
    }

    if (remainingSeconds === 0) {
        return (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-red-600/20 border border-red-500/50 rounded-full animate-pulse">
                <AlertTriangle size={14} className="text-red-400" />
                <span className="text-xs font-bold text-red-400 tracking-wide">TIME&apos;S UP</span>
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-1.5 px-3 py-1 border rounded-full ${bgClass} ${pulseClass}`}>
            <Timer size={14} className={colorClass} />
            <span className={`text-xs font-mono font-bold tracking-wider ${colorClass}`}>
                {formatTime(remainingSeconds)}
            </span>
        </div>
    );
}

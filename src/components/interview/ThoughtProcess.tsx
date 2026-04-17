import React from "react";

interface ThoughtProcessProps {
    value: string;
    onChange: (val: string) => void;
}

export default function ThoughtProcess({ value, onChange }: ThoughtProcessProps) {
    return (
        <div className="w-full flex flex-col bg-slate-900 border-b border-slate-800 p-3">
            <label
                htmlFor="thought-process"
                className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider"
            >
                Thought Process / Reasoning Notes
            </label>
            <textarea
                id="thought-process"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Briefly explain your approach or algorithm before running the code..."
                className="w-full h-20 bg-slate-950 text-slate-200 text-sm  rounded-md p-3 focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-y"
            />
        </div>
    );
}

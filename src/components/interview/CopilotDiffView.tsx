"use client";

import React, { useMemo } from "react";
import { Check, X, GitCompare } from "lucide-react";

interface CopilotDiffViewProps {
    originalCode: string;
    suggestedCode: string;
    onAccept: () => void;
    onReject: () => void;
}

interface DiffLine {
    type: "added" | "removed" | "unchanged";
    content: string;
    lineNumber: number;
}

/**
 * Simple line-based diff algorithm.
 * Compares original vs suggested code line-by-line.
 */
function computeDiff(original: string, suggested: string): DiffLine[] {
    const origLines = original.split("\n");
    const sugLines = suggested.split("\n");
    const diff: DiffLine[] = [];

    // Use a basic LCS-inspired approach for small diffs
    const maxLen = Math.max(origLines.length, sugLines.length);
    let origIdx = 0;
    let sugIdx = 0;
    let lineNum = 1;

    while (origIdx < origLines.length || sugIdx < sugLines.length) {
        const origLine = origIdx < origLines.length ? origLines[origIdx] : undefined;
        const sugLine = sugIdx < sugLines.length ? sugLines[sugIdx] : undefined;

        if (origLine !== undefined && sugLine !== undefined && origLine === sugLine) {
            diff.push({ type: "unchanged", content: origLine, lineNumber: lineNum++ });
            origIdx++;
            sugIdx++;
        } else if (origLine !== undefined && sugLine !== undefined) {
            // Lines differ — show removal then addition
            diff.push({ type: "removed", content: origLine, lineNumber: lineNum });
            diff.push({ type: "added", content: sugLine, lineNumber: lineNum++ });
            origIdx++;
            sugIdx++;
        } else if (origLine !== undefined) {
            diff.push({ type: "removed", content: origLine, lineNumber: lineNum++ });
            origIdx++;
        } else if (sugLine !== undefined) {
            diff.push({ type: "added", content: sugLine, lineNumber: lineNum++ });
            sugIdx++;
        }
    }

    return diff;
}

export default function CopilotDiffView({ originalCode, suggestedCode, onAccept, onReject }: CopilotDiffViewProps) {
    const diffLines = useMemo(() => computeDiff(originalCode, suggestedCode), [originalCode, suggestedCode]);

    const addedCount = diffLines.filter(l => l.type === "added").length;
    const removedCount = diffLines.filter(l => l.type === "removed").length;

    return (
        <div className="flex flex-col border border-purple-500/30 rounded-lg overflow-hidden bg-[#0d1117] shadow-xl animate-in slide-in-from-right-2 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-purple-900/20 border-b border-purple-500/20">
                <div className="flex items-center gap-2 text-xs text-purple-300">
                    <GitCompare size={14} />
                    <span className="font-semibold">AI Copilot Suggestion</span>
                    <span className="text-green-400">+{addedCount}</span>
                    <span className="text-red-400">-{removedCount}</span>
                </div>
            </div>

            {/* Diff View */}
            <div className="flex-1 overflow-y-auto max-h-[400px] font-mono text-xs leading-relaxed">
                {diffLines.map((line, i) => (
                    <div
                        key={i}
                        className={`
                            flex px-2 py-0.5 border-l-2
                            ${line.type === "added"
                                ? "bg-green-500/10 border-green-500 text-green-400"
                                : line.type === "removed"
                                    ? "bg-red-500/10 border-red-500 text-red-400 line-through opacity-60"
                                    : "border-transparent text-slate-500"
                            }
                        `}
                    >
                        <span className="w-6 text-right mr-3 text-slate-700 select-none shrink-0">
                            {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
                        </span>
                        <span className="whitespace-pre-wrap break-all">{line.content}</span>
                    </div>
                ))}
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-2 px-3 py-2.5 bg-[#161b22] border-t border-slate-800">
                <button
                    onClick={onAccept}
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold rounded-md transition-colors shadow-lg shadow-green-600/20"
                >
                    <Check size={14} />
                    Accept & Apply
                </button>
                <button
                    onClick={onReject}
                    className="flex items-center gap-1.5 px-4 py-1.5 bg-slate-800 hover:bg-red-600/80 text-slate-300 hover:text-white text-xs font-semibold rounded-md transition-colors border border-slate-700 hover:border-red-500"
                >
                    <X size={14} />
                    Reject
                </button>
                <span className="ml-auto text-[10px] text-slate-600">
                    Review the AI suggestion before applying
                </span>
            </div>
        </div>
    );
}

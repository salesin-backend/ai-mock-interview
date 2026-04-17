import React, { useEffect, useRef } from "react";
import { TerminalSquare, Trash2 } from "lucide-react";

export interface LogEntry {
    type: "stdout" | "stderr" | "system";
    message: string;
    timestamp: string;
}

interface TerminalWindowProps {
    logs: LogEntry[];
    onClear: () => void;
}

export default function TerminalWindow({ logs, onClear }: TerminalWindowProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs]);

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
                <div className="flex items-center space-x-2 text-slate-300">
                    <TerminalSquare size={16} />
                    <span className="text-xs font-semibold tracking-wider font-mono">TERMINAL OUTPUT</span>
                </div>
                <button
                    onClick={onClear}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-red-400 transition-colors"
                    title="Clear Output"
                >
                    <Trash2 size={16} />
                </button>
            </div>
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed"
            >
                {logs.length === 0 ? (
                    <span className="text-slate-600 italic">No output yet. Run your code to see results here.</span>
                ) : (
                    logs.map((log, i) => (
                        <div
                            key={i}
                            className={`mb-1 break-words ${log.type === "stderr"
                                    ? "text-red-400"
                                    : log.type === "system"
                                        ? "text-blue-400"
                                        : "text-green-400"
                                }`}
                        >
                            <span className="text-slate-600 text-xs mr-3 select-none">
                                [{new Date(log.timestamp).toLocaleTimeString()}]
                            </span>
                            <span className="whitespace-pre-wrap">{log.message}</span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

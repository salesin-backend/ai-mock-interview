"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";


// Layout & Components
import SplitScreenLayout from "@/components/interview/SplitScreenLayout";
import InterviewHeaderBar from "@/components/interview/InterviewHeaderBar";
import FileExplorer from "@/components/interview/FileExplorer";
import CodeEditor from "@/components/interview/CodeEditor";
import ThoughtProcess from "@/components/interview/ThoughtProcess";
import CopilotSidebar from "@/components/interview/CopilotSidebar";
import CopilotDiffView from "@/components/interview/CopilotDiffView";
import InterviewChatPanel from "@/components/interview/InterviewChatPanel";
import TerminalWindow from "@/components/interview/TerminalWindow";
import PreInterviewConsent from "@/components/interview/PreInterviewConsent";

// Hooks
import { useCodeExecution } from "@/hooks/useCodeExecution";
import { useTelemetry } from "@/hooks/useTelemetry";
import { useCopilot } from "@/hooks/useCopilot";
import { useInterviewChat } from "@/hooks/useInterviewChat";

// Utils
import { getLanguageFromPath } from "@/lib/utils/language-detect";

// Types
import type { ScenarioMeta, CodeSnapshot, AIPromptLog, ProctoringEvent } from "@/types";

export default function InterviewRoom() {
    const router = useRouter();
    const params = useParams();
    const roomId = params?.roomId as string;
    const { user } = useUser();

    // ── Interview Lifecycle ──
    const [hasGivenConsent, setHasGivenConsent] = useState(false);
    const [interviewStartTime, setInterviewStartTime] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    // ── Multi-File Workspace State ──
    const [files, setFiles] = useState<Record<string, string>>({});
    const [activeFile, setActiveFile] = useState("");
    const [scenarioMeta, setScenarioMeta] = useState<ScenarioMeta | null>(null);
    const [readonlyFiles, setReadonlyFiles] = useState<string[]>([]);

    // ── Derived State ──
    const activeCode = files[activeFile] || "";
    const activeLanguage = getLanguageFromPath(activeFile);
    const problemContext = scenarioMeta?.description || "";

    // ── Telemetry & Proctoring ──
    const [thoughtProcess, setThoughtProcess] = useState("");
    const [codeTimeline, setCodeTimeline] = useState<CodeSnapshot[]>([]);
    const [candidateAIPrompts, setCandidateAIPrompts] = useState<AIPromptLog[]>([]);
    const [proctoringEvents, setProctoringEvents] = useState<ProctoringEvent[]>([]);

    const telemetry = useTelemetry(roomId);

    // ── Code Execution ──
    const { isRunning, logs, setLogs, addLog, clearLogs, runCode } = useCodeExecution();

    // ── Copilot Diff State ──
    const [pendingDiff, setPendingDiff] = useState<{
        originalCode: string;
        suggestedCode: string;
    } | null>(null);

    // ── Copilot Hook ──
    const copilot = useCopilot({
        files,
        activeFile,
        onResponseLog: (log: AIPromptLog) => {
            setCandidateAIPrompts(prev => [...prev, log]);
            telemetry.setCopilotResponse(log.response || "");
        },
        onError: (err: string) => { addLog("stderr", `[COPILOT ERROR] ${err}`); },
        onDiffProposal: (proposal) => {
            setPendingDiff(proposal);
        },
    });

    // ── Interview Chat Hook ──
    const chat = useInterviewChat({
        roomId,
        files,
        activeFile,
        thoughtProcess,
        problemContext,
        codeTimeline,
        candidateAIPrompts,
        proctoringEvents,
        onError: (err: string) => { addLog("stderr", `[EVAL ERROR] ${err}`); },
    });

    // ══════════════════════════════════════════════════════════════
    // SCENARIO LOADER — Fetches multi-file project from Supabase
    // ══════════════════════════════════════════════════════════════

    useEffect(() => {
        const loadScenario = async () => {
            setIsLoading(true);
            try {
                // 1. Fetch session to get scenario_id
                const sessionRes = await fetch(`/api/sessions/${roomId}`);
                if (!sessionRes.ok) {
                    // Fallback: load demo scenario if session not found
                    const scenarioRes = await fetch("/api/scenarios");
                    const scenarios = await scenarioRes.json();
                    if (scenarios.length > 0) {
                        const detailRes = await fetch(`/api/scenarios/${scenarios[0].id}`);
                        const scenario = await detailRes.json();
                        applyScenario(scenario);
                    } else {
                        loadFallbackScenario();
                    }
                    return;
                }

                const session = await sessionRes.json();
                if (session.scenario_id) {
                    const scenarioRes = await fetch(`/api/scenarios/${session.scenario_id}`);
                    const scenario = await scenarioRes.json();
                    applyScenario(scenario);
                } else {
                    loadFallbackScenario();
                }
            } catch (err) {
                console.error("Failed to load scenario:", err);
                loadFallbackScenario();
            } finally {
                setIsLoading(false);
            }
        };

        function applyScenario(scenario: any) {
            const fileTree = scenario.file_tree || {};
            setFiles(fileTree);
            setActiveFile(scenario.entry_file || Object.keys(fileTree)[0] || "");
            setReadonlyFiles(scenario.readonly_files || []);
            setScenarioMeta({
                id: scenario.id,
                title: scenario.title,
                description: scenario.description,
                category: scenario.category,
                difficulty: scenario.difficulty,
                time_limit_minutes: scenario.time_limit_minutes || 45,
                file_tree: fileTree,
                entry_file: scenario.entry_file,
                readonly_files: scenario.readonly_files || [],
                known_bugs: scenario.known_bugs,
                expected_improvements: scenario.expected_improvements,
                grading_rubric: scenario.grading_rubric,
            });
        }

        function loadFallbackScenario() {
            const fallback: Record<string, string> = {
                "README.md": "# Interview Challenge\n\nWelcome to your vibe coding assessment.\nCheck the Problem Context panel for instructions.",
                "src/App.tsx": 'import React from "react";\n\nexport default function App() {\n  return (\n    <div>\n      <h1>Hello World</h1>\n    </div>\n  );\n}',
                "src/utils/helpers.ts": '// Add your utility functions here\n\nexport function formatDate(date: Date): string {\n  return date.toLocaleDateString();\n}',
            };
            setFiles(fallback);
            setActiveFile("src/App.tsx");
            setReadonlyFiles(["README.md"]);
            setScenarioMeta({
                id: "fallback",
                title: "Demo Workspace",
                description: "This is a fallback demo workspace. Connect a scenario from the scenario bank for a real assessment.",
                category: "demo",
                difficulty: "easy",
                time_limit_minutes: 45,
                file_tree: fallback,
                entry_file: "src/App.tsx",
                readonly_files: ["README.md"],
            });
        }

        if (roomId) {
            loadScenario();
        }
    }, [roomId]);

    // ══════════════════════════════════════════════════════════════
    // HANDLERS
    // ══════════════════════════════════════════════════════════════

    const handleConsentAccept = useCallback(async () => {
        setHasGivenConsent(true);
        setInterviewStartTime(Date.now());
        telemetry.logEvent("SESSION_START", { roomId });

        try {
            await document.documentElement.requestFullscreen();
        } catch (e) {
            console.warn("Fullscreen request denied:", e);
        }
    }, [roomId, telemetry]);

    const handleCodeChange = useCallback((newCode: string) => {
        if (readonlyFiles.includes(activeFile)) return;

        setFiles(prev => ({ ...prev, [activeFile]: newCode }));
        telemetry.logCodeEdit(newCode.length);

        // Record code timeline snapshot (throttled)
        const now = Date.now();
        setCodeTimeline(prev => {
            if (prev.length > 0 && now - prev[prev.length - 1].timestamp < 5000) return prev;
            return [...prev, { timestamp: now, code: newCode, language: activeLanguage, activeFile }];
        });
    }, [activeFile, activeLanguage, readonlyFiles, telemetry]);

    const handleFileSelect = useCallback((filePath: string) => {
        if (filePath === activeFile) return;
        telemetry.logFileSwitch(activeFile, filePath);
        setActiveFile(filePath);
    }, [activeFile, telemetry]);

    const handleRunCode = useCallback(() => {
        runCode(activeCode, activeLanguage, activeFile);
    }, [activeCode, activeLanguage, activeFile, runCode]);

    const handleDiffAccept = useCallback(() => {
        if (!pendingDiff) return;
        setFiles(prev => ({ ...prev, [activeFile]: pendingDiff.suggestedCode }));
        telemetry.logCopilotAcceptance(pendingDiff.suggestedCode.length);
        setPendingDiff(null);
        addLog("system", "✅ AI suggestion accepted and applied.");
    }, [pendingDiff, activeFile, telemetry, addLog]);

    const handleDiffReject = useCallback(() => {
        if (!pendingDiff) return;
        telemetry.logCopilotRejection(pendingDiff.suggestedCode);
        setPendingDiff(null);
        addLog("system", "❌ AI suggestion rejected.");
    }, [pendingDiff, telemetry, addLog]);

    const handleTimeUp = useCallback(() => {
        addLog("stderr", "[TIMER] Time's up! Auto-submitting your workspace...");
        telemetry.logEvent("SESSION_END", { reason: "time_up" });
        telemetry.flushTelemetry();
        chat.handleEvaluate();
    }, [telemetry, chat]);

    const handleEvaluateClick = useCallback(() => {
        telemetry.flushTelemetry();
        chat.handleEvaluate();
    }, [telemetry, chat]);

    // ── Proctoring: Window Focus Detection ──
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden && hasGivenConsent) {
                const event: ProctoringEvent = { type: "tab_switch_warning", timestamp: Date.now() };
                setProctoringEvents(prev => [...prev, event]);
                addLog("stderr", `[SECURITY] Window lost focus at ${new Date().toLocaleTimeString()} — this event has been logged and will affect your Trust Score.`);
            }
        };

        const handleWindowBlur = () => {
            if (hasGivenConsent) {
                const event: ProctoringEvent = { type: "loss_of_focus_warning", timestamp: Date.now() };
                setProctoringEvents(prev => [...prev, event]);
                addLog("stderr", `[SECURITY] Window lost focus at ${new Date().toLocaleTimeString()}`);
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleWindowBlur);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleWindowBlur);
        };
    }, [hasGivenConsent, addLog]);

    // ── Auto-flush telemetry every 30 seconds ──
    useEffect(() => {
        if (!hasGivenConsent) return;
        const interval = setInterval(() => telemetry.flushTelemetry(), 30_000);
        return () => clearInterval(interval);
    }, [hasGivenConsent, telemetry]);

    // ── Paste detection ──
    useEffect(() => {
        const handlePaste = (e: ClipboardEvent) => {
            if (hasGivenConsent) {
                const text = e.clipboardData?.getData("text") || "";
                telemetry.logPasteEvent(text);
                if (text.split("\n").length > 3) {
                    addLog("system", `[TELEMETRY] Large paste detected (${text.split("\n").length} lines) — logged for AI Fluency analysis.`);
                }
            }
        };
        document.addEventListener("paste", handlePaste);
        return () => document.removeEventListener("paste", handlePaste);
    }, [hasGivenConsent, telemetry, addLog]);

    // ══════════════════════════════════════════════════════════════
    // LOADING STATE
    // ══════════════════════════════════════════════════════════════

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen bg-[#0a0a14] text-slate-400">
                <div className="text-center space-y-4">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    <p className="text-sm">Loading workspace...</p>
                </div>
            </div>
        );
    }

    // ══════════════════════════════════════════════════════════════
    // CONSENT GATE
    // ══════════════════════════════════════════════════════════════

    if (!hasGivenConsent) {
        return <PreInterviewConsent onAccept={handleConsentAccept} />;
    }

    // ══════════════════════════════════════════════════════════════
    // RENDER — INTERVIEW ROOM
    // ══════════════════════════════════════════════════════════════

    const trustScore = Math.max(0, 100 - proctoringEvents.filter(
        e => e.type === "tab_switch_warning"
    ).length * 20 - proctoringEvents.filter(
        e => e.type === "loss_of_focus_warning"
    ).length * 10);

    const ChatPanel = (
        <InterviewChatPanel
            problemContext={problemContext}
            messages={chat.messages}
            isChatting={chat.isChatting}
            chatInput={chat.chatInput}
            setChatInput={chat.setChatInput}
            handleSendMessage={chat.handleSendMessage}
        />
    );

    const FileExplorerPanel = (
        <FileExplorer
            files={files}
            activeFile={activeFile}
            onFileSelect={handleFileSelect}
            readonlyFiles={readonlyFiles}
        />
    );

    const isReadonly = readonlyFiles.includes(activeFile);

    const EditorPanel = (
        <div className="flex flex-col h-full">
            {/* Toolbar */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1a1a2e] border-b border-slate-800 shrink-0">
                <button
                    onClick={handleRunCode}
                    disabled={isRunning || isReadonly}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-medium rounded transition-colors"
                >
                    {isRunning ? "Running..." : "▶ Run"}
                </button>
                <button
                    onClick={() => copilot.setIsCopilotOpen(!copilot.isCopilotOpen)}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${copilot.isCopilotOpen
                        ? "bg-amber-600 text-white"
                        : "bg-slate-700 hover:bg-slate-600 text-slate-300"
                        }`}
                >
                    🤖 Copilot
                </button>
                <button
                    onClick={handleEvaluateClick}
                    disabled={chat.isEvaluating}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-medium rounded transition-colors ml-auto"
                >
                    {chat.isEvaluating ? "Evaluating..." : "📤 Submit to AI"}
                </button>
            </div>

            {/* Editor + Copilot Sidebar */}
            <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 flex flex-col overflow-hidden">
                    {/* Diff View or Code Editor */}
                    {pendingDiff ? (
                        <div className="flex-1 overflow-auto p-2">
                            <CopilotDiffView
                                originalCode={pendingDiff.originalCode}
                                suggestedCode={pendingDiff.suggestedCode}
                                onAccept={handleDiffAccept}
                                onReject={handleDiffReject}
                            />
                        </div>
                    ) : (
                        <div className="flex-1 overflow-hidden">
                            <CodeEditor
                                code={activeCode}
                                language={activeLanguage}
                                onChange={handleCodeChange}
                                readonly={isReadonly}
                                activeFileName={activeFile}
                            />
                        </div>
                    )}

                    {/* Thought Process */}
                    <ThoughtProcess
                        value={thoughtProcess}
                        onChange={setThoughtProcess}
                    />
                </div>

                {/* Copilot Sidebar */}
                <CopilotSidebar
                    isOpen={copilot.isCopilotOpen}
                    onClose={() => copilot.setIsCopilotOpen(false)}
                    messages={copilot.copilotMessages}
                    isThinking={copilot.isCopilotThinking}
                    input={copilot.copilotInput}
                    setInput={copilot.setCopilotInput}
                    onSubmit={copilot.handleCopilotSubmit}
                />
            </div>
        </div>
    );

    return (
        <SplitScreenLayout
            headerBar={
                <InterviewHeaderBar
                    scenarioTitle={scenarioMeta?.title || "Interview"}
                    durationMinutes={scenarioMeta?.time_limit_minutes || 45}
                    startTime={interviewStartTime}
                    trustScore={trustScore}
                    proctoringEvents={proctoringEvents}
                    onTimeUp={handleTimeUp}
                />
            }
            chatPanel={ChatPanel}
            fileExplorerPanel={FileExplorerPanel}
            editorPanel={EditorPanel}
            terminalPanel={<TerminalWindow logs={logs} onClear={clearLogs} />}
        />
    );
}

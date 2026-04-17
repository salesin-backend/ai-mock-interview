"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import {
    SystemDesignMessage,
    SystemDesignPhase,
    SYSTEM_DESIGN_PHASES,
    SystemDesignEvaluation,
    SystemDesignQuestion,
} from "@/types";
import SystemDesignChatPanel from "@/components/interview/SystemDesignChatPanel";
import SystemDesignEvaluationModal from "@/components/interview/SystemDesignEvaluationModal";

// Dynamic import to avoid SSR issues with React Flow
const SystemDesignCanvas = dynamic(
    () => import("@/components/interview/SystemDesignCanvas"),
    { ssr: false }
);



const INTERVIEW_DURATION_SECONDS = 45 * 60; // 45 minutes
const PHASE_ORDER: SystemDesignPhase[] = [
    "requirement", "estimation", "high_level", "api_data", "deep_dive", "tradeoff", "completed"
];

export default function SystemDesignRoom() {
    const params = useParams();
    const roomId = (params?.roomId as string) || "sd-room";

    // ── Session state ──────────────────────────────────────────────
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [question, setQuestion] = useState<SystemDesignQuestion | null>(null);
    const [isSessionLoading, setIsSessionLoading] = useState(true);
    const [sessionConfig, setSessionConfig] = useState<any>(null);
    const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null);
    const [creditError, setCreditError] = useState<string | null>(null);

    // ── Interview state ────────────────────────────────────────────
    const [currentPhase, setCurrentPhase] = useState<SystemDesignPhase>("requirement");
    const [messages, setMessages] = useState<SystemDesignMessage[]>([]);
    const [chatInput, setChatInput] = useState("");
    const [isChatting, setIsChatting] = useState(false);
    const [canAdvancePhase, setCanAdvancePhase] = useState(false);

    // ── Timer ──────────────────────────────────────────────────────
    const [elapsedSeconds, setElapsedSeconds] = useState(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const interviewStarted = useRef(false);

    // ── Evaluation ─────────────────────────────────────────────────
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [evaluation, setEvaluation] = useState<SystemDesignEvaluation | null>(null);

    // ── Diagram state (from React Flow canvas) ─────────────────────
    const [diagramNodes, setDiagramNodes] = useState<any[]>([]);
    const [diagramEdges, setDiagramEdges] = useState<any[]>([]);
    const handleDiagramChange = useCallback((nodes: any[], edges: any[]) => {
        setDiagramNodes(nodes);
        setDiagramEdges(edges);
    }, []);

    // Phase message counters for auto-advance
    const phaseMessageCount = useRef<Record<string, number>>({});

    // ── Idle detection refs ─────────────────────────────────────────
    const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
    const lastActivityRef = useRef<number>(Date.now());
    const idleNudgeCountRef = useRef<number>(0);
    const IDLE_TIMEOUT_MS = 90_000; // 90 seconds idle → proactive nudge
    const MAX_IDLE_NUDGES = 3; // Maximum nudges per phase before auto-advancing
    const autoAdvanceTimerRef = useRef<NodeJS.Timeout | null>(null);

    // ─────────────────────────────────────────────────────────────────
    // 1. Load session config
    // ─────────────────────────────────────────────────────────────────
    useEffect(() => {
        const loadSession = async () => {
            if (["test-room", "demo-room", "sys-design-room"].includes(roomId)) {
                setSessionConfig({
                    targetCompany: "Google",
                    seniorityLevel: "Mid-Senior",
                    // No questionId → start API will pick a random question
                });
            } else {
                try {
                    const res = await fetch(`/api/sessions/${roomId}`);
                    if (res.ok) setSessionConfig(await res.json());
                } catch { /* use defaults */ }
            }
        };
        loadSession().finally(() => setIsSessionLoading(false));
    }, [roomId]);

    // ─────────────────────────────────────────────────────────────────
    // 2. Start system design session (deduct 3 credits, load question)
    // ─────────────────────────────────────────────────────────────────
    useEffect(() => {
        if (isSessionLoading || interviewStarted.current) return;
        interviewStarted.current = true;

        const startSession = async () => {
            try {
                const res = await fetch("/api/system-design/start", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        question_id: sessionConfig?.questionId,
                        room_id: roomId,
                        target_company: sessionConfig?.targetCompany || "Google",
                        seniority: sessionConfig?.seniorityLevel || "Mid-Senior",
                    }),
                });
                const data = await res.json();

                if (!res.ok) {
                    if (res.status === 402) {
                        setCreditError(`Insufficient credits (need 3, have ${data.credits_remaining}). Please top up your credits.`);
                    } else {
                        setCreditError(data.error || "Failed to start session.");
                    }
                    return;
                }

                setSessionId(data.session_id);
                setQuestion(data.question);
                setCreditsRemaining(data.credits_remaining);

                // Show opening message from AI
                setMessages([{
                    role: "model",
                    content: data.opening_message,
                    phase: "requirement",
                }]);

                // Start timer
                timerRef.current = setInterval(() => {
                    setElapsedSeconds(prev => {
                        if (prev >= INTERVIEW_DURATION_SECONDS) {
                            handleEndInterview();
                            clearInterval(timerRef.current!);
                        }
                        return prev + 1;
                    });
                }, 1000);

            } catch (err: any) {
                setCreditError(err.message || "Failed to initialize session.");
            }
        };

        startSession();
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSessionLoading]);

    // ─────────────────────────────────────────────────────────────────
    // 2b. Idle detection → Proactive AI nudge
    // ─────────────────────────────────────────────────────────────────
    const sendProactiveNudge = useCallback(async () => {
        if (currentPhase === "completed" || isChatting || isEvaluating) return;
        if (idleNudgeCountRef.current >= MAX_IDLE_NUDGES) {
            // Too many nudges in this phase, auto-advance
            handleNextPhase();
            return;
        }

        idleNudgeCountRef.current += 1;
        setIsChatting(true);

        try {
            const nudgeMessage = getIdleNudgeMessage(currentPhase, idleNudgeCountRef.current);
            const res = await fetch("/api/system-design/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: [
                        ...messages.map(m => ({ role: m.role, content: m.content })),
                        { role: "user", content: nudgeMessage }
                    ],
                    phase: currentPhase,
                    question_id: question?.id,
                    targetCompany: sessionConfig?.targetCompany || "Google",
                    seniority: sessionConfig?.seniorityLevel || "Mid-Senior",
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setMessages(prev => [...prev, {
                    role: "model",
                    content: data.content,
                    phase: currentPhase,
                    phase_complete: data.phase_complete,
                }]);
                if (data.phase_complete) {
                    triggerAutoAdvance();
                }
            }
        } catch { /* silent fail for nudge */ }
        finally {
            setIsChatting(false);
            lastActivityRef.current = Date.now();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentPhase, isChatting, isEvaluating, messages, question, sessionConfig]);

    // Idle timer effect
    useEffect(() => {
        if (currentPhase === "completed" || !question) return;

        const checkIdle = () => {
            const idleMs = Date.now() - lastActivityRef.current;
            if (idleMs >= IDLE_TIMEOUT_MS && !isChatting) {
                sendProactiveNudge();
            }
        };

        idleTimerRef.current = setInterval(checkIdle, 15_000); // Check every 15s
        return () => { if (idleTimerRef.current) clearInterval(idleTimerRef.current); };
    }, [currentPhase, question, isChatting, sendProactiveNudge]);

    function getIdleNudgeMessage(phase: SystemDesignPhase, nudgeCount: number): string {
        const nudges: Record<string, string[]> = {
            requirement: [
                "[SYSTEM: The candidate has been silent. Proactively ask them a clarifying question to get the conversation going. Don't mention they were silent.]",
                "[SYSTEM: Still no response. Ask another specific question about the system requirements to help them start thinking.]",
                "[SYSTEM: Third prompt with no engagement. Give them a hint about what to ask and move the conversation forward.]",
            ],
            estimation: [
                "[SYSTEM: Candidate is quiet. Prompt them to start with a traffic estimation. Give a starting point if needed.]",
                "[SYSTEM: Still waiting. Ask them directly: 'How many users per day are we targeting?' to get them going.]",
                "[SYSTEM: No progress. Provide a rough number and ask them to estimate storage from there.]",
            ],
            high_level: [
                "[SYSTEM: Candidate hasn't responded. Ask them to walk you through the high-level architecture — 'How would you break this down into services?']",
                "[SYSTEM: Still silent. Ask about a specific component: 'Where does the data flow start?']",
                "[SYSTEM: Nudge them by mentioning a key component they should consider.]",
            ],
            api_data: [
                "[SYSTEM: Candidate is idle. Ask them about the main API endpoint design.]",
                "[SYSTEM: Prompt them on data model: 'What does your database schema look like for the core entity?']",
                "[SYSTEM: Ask about a specific query pattern to move things forward.]",
            ],
            deep_dive: [
                "[SYSTEM: Candidate has gone quiet. Challenge them on scalability of a specific component.]",
                "[SYSTEM: Ask about failure modes: 'What happens if this service goes down?']",
                "[SYSTEM: Push on a technical detail they mentioned earlier.]",
            ],
            tradeoff: [
                "[SYSTEM: Candidate is silent. Ask about a specific trade-off in their design.]",
                "[SYSTEM: Ask: 'If traffic grows 100x, what breaks first in your design?']",
                "[SYSTEM: Prompt on budget: 'If you had to cut infrastructure costs by half, what would you remove?']",
            ],
        };
        const phaseNudges = nudges[phase] || nudges.requirement;
        return phaseNudges[Math.min(nudgeCount - 1, phaseNudges.length - 1)];
    }

    // ─────────────────────────────────────────────────────────────────
    // 3. Send chat message
    // ─────────────────────────────────────────────────────────────────
    const handleSendMessage = useCallback(async () => {
        if (!chatInput.trim() || isChatting || currentPhase === "completed") return;

        const userMsg: SystemDesignMessage = {
            role: "user",
            content: chatInput,
            phase: currentPhase,
        };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setChatInput("");
        setIsChatting(true);
        setCanAdvancePhase(false);

        try {
            const res = await fetch("/api/system-design/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages.map(m => ({ role: m.role, content: m.content })),
                    phase: currentPhase,
                    question_id: question?.id,
                    targetCompany: sessionConfig?.targetCompany || "Google",
                    seniority: sessionConfig?.seniorityLevel || "Mid-Senior",
                    resumeText: sessionConfig?.resumeText || "",
                    jobDescription: sessionConfig?.jobDescription || "",
                }),
            });

            const data = await res.json();

            if (res.ok) {
                const aiMsg: SystemDesignMessage = {
                    role: "model",
                    content: data.content,
                    phase: currentPhase,
                    phase_complete: data.phase_complete,
                    resume_inconsistency_warning: data.resume_inconsistency_warning,
                };
                setMessages(prev => [...prev, aiMsg]);

                // Track message count per phase
                phaseMessageCount.current[currentPhase] = (phaseMessageCount.current[currentPhase] || 0) + 1;

                // Reset idle tracking on activity
                lastActivityRef.current = Date.now();
                idleNudgeCountRef.current = 0;

                // Auto-advance: if AI signals phase_complete, auto-advance after 3s
                if (data.phase_complete) {
                    setCanAdvancePhase(true);
                    triggerAutoAdvance();
                }
            } else {
                setMessages(prev => [...prev, {
                    role: "system",
                    content: `Error: ${data.error}`,
                }]);
            }
        } catch {
            setMessages(prev => [...prev, { role: "system", content: "Failed to send message." }]);
        } finally {
            setIsChatting(false);
        }
    }, [chatInput, isChatting, currentPhase, messages, question, sessionConfig]);

    // ─────────────────────────────────────────────────────────────────
    // 4. Advance phase
    // ─────────────────────────────────────────────────────────────────
    const handleNextPhase = useCallback(() => {
        const currentIdx = PHASE_ORDER.indexOf(currentPhase);
        if (currentIdx === -1 || currentIdx >= PHASE_ORDER.length - 2) return;

        // Clear any pending auto-advance timer
        if (autoAdvanceTimerRef.current) {
            clearTimeout(autoAdvanceTimerRef.current);
            autoAdvanceTimerRef.current = null;
        }

        const nextPhase = PHASE_ORDER[currentIdx + 1];
        setCurrentPhase(nextPhase);
        setCanAdvancePhase(false);
        idleNudgeCountRef.current = 0; // Reset idle nudges for new phase
        lastActivityRef.current = Date.now(); // Reset idle timer

        const phaseLabel = SYSTEM_DESIGN_PHASES.find(p => p.id === nextPhase)?.label || nextPhase;
        setMessages(prev => [
            ...prev,
            {
                role: "system",
                content: `Moving to: ${phaseLabel}`,
            },
            {
                role: "model",
                content: getPhaseTransitionMessage(nextPhase),
                phase: nextPhase,
            }
        ]);
    }, [currentPhase]);

    // Auto-advance helper: triggers phase transition after a delay
    const triggerAutoAdvance = useCallback(() => {
        if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = setTimeout(() => {
            handleNextPhase();
        }, 3000); // 3 second delay so user reads AI's last message
    }, [handleNextPhase]);

    // Cleanup auto-advance timer on unmount
    useEffect(() => {
        return () => {
            if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
        };
    }, []);

    function getPhaseTransitionMessage(phase: SystemDesignPhase): string {
        const transitions: Partial<Record<SystemDesignPhase, string>> = {
            estimation: "Alright, I think I have a good sense of the scope. Before we jump into design — can you give me some rough numbers? How much traffic are we expecting? How much data needs to be stored?",
            high_level: "Those numbers give us a good baseline. Now — at a high level, how would you architect this? Walk me through the major pieces.",
            api_data: "I like where this is going. Let's get more concrete — what would the API look like? And how are you thinking about the data model?",
            deep_dive: `Good foundation. Let's zoom in — I'm curious about ${question?.deep_dive_focus || "the most critical piece here"}. How would you handle that in more detail?`,
            tradeoff: "We've covered a lot of ground. Before we wrap up — every design has trade-offs. Talk me through the ones you're making here.",
            completed: "That was a great discussion. I'll put together your evaluation now — give me just a moment.",
        };
        return transitions[phase] || `Let's continue.`;
    }

    // ─────────────────────────────────────────────────────────────────
    // 5. End interview & evaluate
    // ─────────────────────────────────────────────────────────────────
    const handleEndInterview = useCallback(async () => {
        if (isEvaluating) return;
        setIsEvaluating(true);
        setCurrentPhase("completed");
        if (timerRef.current) clearInterval(timerRef.current);

        setMessages(prev => [...prev, {
            role: "system",
            content: "Generating your evaluation report...",
        }]);

        try {
            const diagramJSON = {
                nodes: diagramNodes.map((n: any) => ({
                    type: n.data?.nodeType,
                    label: n.data?.label,
                    technologies: n.data?.technologies || [],
                })),
                edges: diagramEdges.map((e: any) => ({
                    source: diagramNodes.find((n: any) => n.id === e.source)?.data?.label || e.source,
                    target: diagramNodes.find((n: any) => n.id === e.target)?.data?.label || e.target,
                })),
            };

            const res = await fetch("/api/system-design/evaluate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    session_id: sessionId,
                    question_id: question?.id,
                    conversation: messages,
                    diagram: diagramJSON,
                    targetCompany: sessionConfig?.targetCompany || "Google",
                    seniority: sessionConfig?.seniorityLevel || "Mid-Senior",
                    duration_seconds: elapsedSeconds,
                }),
            });
            const data = await res.json();

            if (res.ok) {
                setEvaluation(data as SystemDesignEvaluation);
            } else {
                setMessages(prev => [...prev, {
                    role: "system",
                    content: `Evaluation failed: ${data.error}`,
                }]);
            }
        } catch (err: any) {
            setMessages(prev => [...prev, {
                role: "system",
                content: "Evaluation request failed. Please try again.",
            }]);
        } finally {
            setIsEvaluating(false);
        }
    }, [isEvaluating, sessionId, question, messages, sessionConfig, elapsedSeconds, diagramNodes, diagramEdges]);

    // ─────────────────────────────────────────────────────────────────
    // Loading / Error states
    // ─────────────────────────────────────────────────────────────────
    if (isSessionLoading) {
        return (
            <div className="flex h-screen w-full bg-[#0d1117] items-center justify-center">
                <div className="text-slate-400 text-sm flex items-center gap-3">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                    <span className="ml-2">Initializing session...</span>
                </div>
            </div>
        );
    }

    if (creditError) {
        return (
            <div className="flex h-screen w-full bg-[#0d1117] items-center justify-center p-8">
                <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-8 max-w-md text-center space-y-4">
                    <div className="text-4xl">⚠️</div>
                    <h2 className="text-slate-100 font-bold text-xl">Cannot Start Interview</h2>
                    <p className="text-slate-400 text-sm">{creditError}</p>
                    <a href="/pricing" className="inline-block mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-all">
                        Get More Credits
                    </a>
                </div>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────────
    // Main Layout
    // ─────────────────────────────────────────────────────────────────
    return (
        <div className="flex h-screen w-full bg-[#0d1117] overflow-hidden font-sans">

            {/* ── React Flow Architecture Diagram (70%) ───────── */}
            <div className="flex-[7] relative border-r border-slate-800">
                {/* Title overlay — positioned to avoid sidebar */}
                <div className="absolute top-4 left-[230px] z-40 bg-slate-900/80 backdrop-blur border border-slate-700 rounded-lg px-4 py-2 shadow-lg">
                    <h1 className="text-slate-200 font-semibold tracking-wide flex items-center gap-2 text-sm">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)] animate-pulse" />
                        {question ? `System Design: ${question.title}` : "System Design Interview"}
                    </h1>
                    {question && (
                        <span className="text-[10px] text-slate-500 block mt-0.5">
                            {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)} · {question.expected_scale}
                        </span>
                    )}
                </div>

                <SystemDesignCanvas onDiagramChange={handleDiagramChange} />
            </div>

            {/* ── Chat Panel (30%) ───────────────────────────────── */}
            <div className="flex-[3] flex flex-col bg-slate-950 shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.5)] z-10 min-w-0">
                <SystemDesignChatPanel
                    messages={messages}
                    isChatting={isChatting}
                    chatInput={chatInput}
                    setChatInput={setChatInput}
                    handleSendMessage={handleSendMessage}
                    currentPhase={currentPhase}
                    onNextPhase={handleNextPhase}
                    canAdvancePhase={canAdvancePhase}
                    onEndInterview={handleEndInterview}
                    isEvaluating={isEvaluating}
                    totalDurationSeconds={elapsedSeconds}
                />
            </div>

            {/* ── Evaluation Modal ───────────────────────────────── */}
            {evaluation && (
                <SystemDesignEvaluationModal
                    evaluation={evaluation}
                    onClose={() => setEvaluation(null)}
                />
            )}
        </div>
    );
}

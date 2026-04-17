// ──────────────────────────────────────────────────────────────────
// 5-Dimensional AI Fluency Rubric (n8n/DeepSeek response schema)
// ──────────────────────────────────────────────────────────────────
export type AIFluencyScores = {
    prompt_engineering_score: number;      // 0-100, weight: 25%
    critical_evaluation_score: number;     // 0-100, weight: 25%
    integration_quality: number;           // 0-100, weight: 20%
    independence_score: number;            // 0-100, weight: 15%
    communication_score: number;           // 0-100, weight: 15%
};

export type Message = {
    role: "user" | "model" | "system";
    content: string;
    scores?: {
        codeCorrectness: number;
        complexity: number;
        tradeOffArticulation: number;
        reasoningClarity: number;
        aiFluency?: AIFluencyScores;
    };
    followUpQuestion?: string;
    candidate_transcript?: string;
    vocal_delivery_feedback?: {
        speakingPaceWPM?: string;
        fillerWordsDetected?: string[];
        confidenceAndTone?: string;
        overallAdvice?: string;
    };
};

export type CodeSnapshot = {
    timestamp: number;
    code: string;
    language: string;
    activeFile?: string;
};

export type WorkspaceSnapshot = {
    timestamp: number;
    files: Record<string, string>;
    activeFile: string;
};

export type AIPromptLog = {
    timestamp: number;
    prompt: string;
    response?: string;
};

export type ProctoringEvent = {
    type: "tab_switch_warning" | "loss_of_focus_warning" | "liveness_warning";
    timestamp: number;
};

export type ScenarioMeta = {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    time_limit_minutes: number;
    file_tree: Record<string, string>;
    entry_file: string;
    readonly_files: string[];
    known_bugs?: string[];
    expected_improvements?: string[];
    grading_rubric?: Record<string, any>;
};

export type InterviewMetrics = {
    trust_score: number;
    ai_collaboration_score?: number | null;
    code_correctness?: number | null;
    feedback?: string;
};

export type InterviewSession = {
    id: string;
    role: string;
    company: string;
    seniority: string;
    created_at: string;
    scenario_id?: string;
    interview_metrics?: InterviewMetrics[];
};

// ──────────────────────────────────────────────────────────────────
// System Design Interview Types
// ──────────────────────────────────────────────────────────────────

export type SystemDesignPhase =
    | 'requirement'
    | 'estimation'
    | 'high_level'
    | 'api_data'
    | 'deep_dive'
    | 'tradeoff'
    | 'completed';

export const SYSTEM_DESIGN_PHASES: { id: SystemDesignPhase; label: string; duration: number }[] = [
    { id: 'requirement', label: 'Requirements', duration: 8 },
    { id: 'estimation', label: 'Estimation', duration: 5 },
    { id: 'high_level', label: 'High-Level Design', duration: 12 },
    { id: 'api_data', label: 'API & Data Model', duration: 8 },
    { id: 'deep_dive', label: 'Deep Dive', duration: 15 },
    { id: 'tradeoff', label: 'Trade-offs', duration: 8 },
    { id: 'completed', label: 'Complete', duration: 0 },
];

export type SystemDesignMessage = {
    role: 'user' | 'model' | 'system';
    content: string;
    phase?: SystemDesignPhase;
    phase_complete?: boolean;    // AI signals candidate is ready to advance
    resume_inconsistency_warning?: boolean;
};

export type SystemDesignRubricScores = {
    requirement_gathering: number;   // 1-4
    architecture_breadth: number;    // 1-4
    depth: number;                   // 1-4
    tradeoff_management: number;     // 1-4
    communication: number;           // 1-4
    scale_awareness: number;         // 1-4
};

export type HireDecision = 'strong_hire' | 'hire' | 'no_hire';

export type SystemDesignEvaluation = {
    session_id: string;
    question_id: string;
    scores: SystemDesignRubricScores;
    total_score: number;             // 6-24
    hire_decision: HireDecision;
    strengths: string[];
    improvements: string[];
    detailed_feedback: string;
    recommended_resources: string[];
};

export type SystemDesignQuestion = {
    id: string;
    title: string;
    difficulty: 'junior' | 'mid' | 'senior' | 'expert';
    plan: 'free' | 'premium';
    prompt: string;
    deep_dive_focus: string;
    expected_scale: string;
    target_companies: string[];
    tags: string[];
};

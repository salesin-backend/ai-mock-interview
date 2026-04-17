/**
 * Telemetry Types for Anti-Vibe-Coding Detection Engine.
 * These structured events are buffered client-side and flushed to Supabase.
 */

export type TelemetryEventType =
    | "COPILOT_PROMPT"
    | "CODE_PASTE"
    | "CODE_EDIT"
    | "COPILOT_ACCEPTANCE"
    | "COPILOT_REJECTION"
    | "FILE_SWITCH"
    | "SESSION_START"
    | "SESSION_END";

export interface TelemetryEvent {
    type: TelemetryEventType;
    timestamp: number;
    payload: Record<string, any>;
}

export interface TelemetryFlushPayload {
    sessionId: string;
    events: TelemetryEvent[];
}

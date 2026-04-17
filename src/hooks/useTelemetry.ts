"use client";

import { useRef, useCallback } from "react";
import type { TelemetryEvent, TelemetryFlushPayload } from "@/lib/telemetry/telemetry-types";

/**
 * useTelemetry — Client-side Anti-Vibe-Coding telemetry hook.
 * Buffers timestamped events in a ref (no re-renders) and flushes to /api/telemetry.
 *
 * Tracks:
 * - CODE_PASTE: Large clipboard pastes (>3 lines) indicating blind AI copy-paste.
 * - COPILOT_PROMPT: Length of each copilot prompt sent + code context length.
 * - COPILOT_ACCEPTANCE: When the user accepts AI-suggested code via the diff view.
 * - COPILOT_REJECTION: When the user rejects AI-suggested code (critical evaluation signal).
 * - CODE_EDIT: Keystroke-based edits to measure genuine coding activity.
 * - FILE_SWITCH: When the user navigates between files in the workspace.
 */
export function useTelemetry(sessionId: string | null) {
    const eventsBuffer = useRef<TelemetryEvent[]>([]);
    const lastCopilotResponse = useRef<string>("");

    /** Log a generic telemetry event */
    const logEvent = useCallback((type: TelemetryEvent["type"], payload: Record<string, any>) => {
        eventsBuffer.current.push({
            type,
            timestamp: Date.now(),
            payload,
        });
    }, []);

    /** Track a paste event — flag if > 3 lines (suspicious blind paste) */
    const logPasteEvent = useCallback((pastedText: string) => {
        const lineCount = pastedText.split("\n").length;
        const charCount = pastedText.length;

        logEvent("CODE_PASTE", {
            lineCount,
            charCount,
            isSuspicious: lineCount > 3,
        });
    }, [logEvent]);

    /** Track a copilot prompt submission */
    const logCopilotPrompt = useCallback((promptText: string, codeContext: string) => {
        logEvent("COPILOT_PROMPT", {
            promptLength: promptText.length,
            codeContextLength: codeContext.length,
        });
    }, [logEvent]);

    /** Track a copilot response (store for acceptance detection) */
    const setCopilotResponse = useCallback((response: string) => {
        lastCopilotResponse.current = response;
    }, []);

    /** Track when candidate ACCEPTS AI suggestion via diff view */
    const logCopilotAcceptance = useCallback((suggestionLength: number) => {
        logEvent("COPILOT_ACCEPTANCE", {
            suggestionLength,
            timestamp: Date.now(),
        });
        lastCopilotResponse.current = "";
    }, [logEvent]);

    /** Track when candidate REJECTS AI suggestion via diff view */
    const logCopilotRejection = useCallback((originalSuggestion: string, reason?: string) => {
        logEvent("COPILOT_REJECTION", {
            suggestionLength: originalSuggestion.length,
            reason: reason || "user_rejected",
        });
        lastCopilotResponse.current = "";
    }, [logEvent]);

    /** Track file switches for workspace navigation patterns */
    const logFileSwitch = useCallback((fromFile: string, toFile: string) => {
        logEvent("FILE_SWITCH", { fromFile, toFile });
    }, [logEvent]);

    /** Check if a code change matches the copilot suggestion (>70% similarity) */
    const checkCopilotAcceptance = useCallback((newCode: string) => {
        const suggestion = lastCopilotResponse.current;
        if (!suggestion || suggestion.length < 10) return;

        // Simple Jaccard-like line overlap check
        const suggestionLines = new Set(suggestion.split("\n").map(l => l.trim()).filter(Boolean));
        const codeLines = new Set(newCode.split("\n").map(l => l.trim()).filter(Boolean));

        let matches = 0;
        suggestionLines.forEach(line => {
            if (codeLines.has(line)) matches++;
        });

        const overlapRatio = suggestionLines.size > 0 ? matches / suggestionLines.size : 0;

        if (overlapRatio > 0.7) {
            logEvent("COPILOT_ACCEPTANCE", {
                overlapRatio: Math.round(overlapRatio * 100),
                suggestionLength: suggestion.length,
            });
            lastCopilotResponse.current = "";
        }
    }, [logEvent]);

    /** Log a code edit event (debounced externally) */
    const logCodeEdit = useCallback((editLength: number) => {
        logEvent("CODE_EDIT", { editLength });
    }, [logEvent]);

    /** Flush all buffered events to /api/telemetry */
    const flushTelemetry = useCallback(async () => {
        if (!sessionId || eventsBuffer.current.length === 0) return;

        const payload: TelemetryFlushPayload = {
            sessionId,
            events: [...eventsBuffer.current],
        };

        // Clear buffer immediately to prevent double-flush
        eventsBuffer.current = [];

        try {
            await fetch("/api/telemetry", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
        } catch (err) {
            console.error("Telemetry flush failed:", err);
            // Re-add events to buffer on failure for retry
            eventsBuffer.current.push(...payload.events);
        }
    }, [sessionId]);

    return {
        logEvent,
        logPasteEvent,
        logCopilotPrompt,
        setCopilotResponse,
        logCopilotAcceptance,
        logCopilotRejection,
        logFileSwitch,
        checkCopilotAcceptance,
        logCodeEdit,
        flushTelemetry,
        getEventCount: () => eventsBuffer.current.length,
    };
}

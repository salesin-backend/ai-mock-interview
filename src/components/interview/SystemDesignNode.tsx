"use client";

import React, { memo } from "react";
import { Handle, Position, NodeProps } from "@xyflow/react";

// ═══════════════════════════════════════════════════════════════════
// ICON LIBRARY — SVG icons for all system design components
// ═══════════════════════════════════════════════════════════════════
const icons: Record<string, React.ReactNode> = {
    // ── Clients & Users ────────────────────────────────────────────
    client: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
        </svg>
    ),
    mobile: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="5" y="2" width="14" height="20" rx="2" /><path d="M12 18h.01" />
        </svg>
    ),
    browser: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="2" y="3" width="20" height="18" rx="2" /><path d="M2 9h20M9 21V9" />
        </svg>
    ),
    iot: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="3" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
        </svg>
    ),
    users: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    ),
    // ── Networking ─────────────────────────────────────────────────
    loadbalancer: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        </svg>
    ),
    gateway: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" /><path d="M6 1v3M10 1v3M14 1v3" />
        </svg>
    ),
    dns: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    ),
    cdn: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    ),
    firewall: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
        </svg>
    ),
    proxy: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
    ),
    // ── Compute ────────────────────────────────────────────────────
    server: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="2" y="2" width="20" height="8" rx="2" /><rect x="2" y="14" width="20" height="8" rx="2" /><circle cx="6" cy="6" r="1" fill="currentColor" /><circle cx="6" cy="18" r="1" fill="currentColor" />
        </svg>
    ),
    microservice: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
    ),
    container: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M22 12.5V6l-10-4L2 6v6.5l10 4 10-4z" /><path d="M2 6l10 4 10-4" /><path d="M12 22V10" />
        </svg>
    ),
    kubernetes: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="10" /><path d="M12 6v12M6 12h12M8 8l8 8M16 8l-8 8" />
        </svg>
    ),
    serverless: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
    ),
    worker: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),
    // ── Data Stores ────────────────────────────────────────────────
    database: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4.03 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
        </svg>
    ),
    nosql: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /><rect x="2" y="7" width="20" height="6" rx="1" />
        </svg>
    ),
    cache: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
    ),
    storage: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
    ),
    search: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
        </svg>
    ),
    datalake: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <ellipse cx="12" cy="18" rx="10" ry="4" /><path d="M2 14c0 2.21 4.48 4 10 4s10-1.79 10-4" /><path d="M22 14V6c0-2.21-4.48-4-10-4S2 3.79 2 6v8" />
        </svg>
    ),
    // ── Messaging & Events ─────────────────────────────────────────
    queue: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="1" y="6" width="5" height="12" rx="1" /><rect x="9" y="6" width="5" height="12" rx="1" /><rect x="17" y="6" width="5" height="12" rx="1" />
        </svg>
    ),
    eventbus: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M2 12h20" strokeWidth="3" /><path d="M7 6v12M12 4v16M17 6v12" />
        </svg>
    ),
    pubsub: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M4 12h16M12 4v16" /><circle cx="4" cy="12" r="2" /><circle cx="20" cy="12" r="2" /><circle cx="12" cy="4" r="2" /><circle cx="12" cy="20" r="2" />
        </svg>
    ),
    stream: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />
        </svg>
    ),
    websocket: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M5 12h14" /><path d="M12 5l7 7-7 7" /><path d="M12 19l-7-7 7-7" />
        </svg>
    ),
    // ── Security & Auth ────────────────────────────────────────────
    auth: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    ),
    oauth: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" />
        </svg>
    ),
    encryption: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
        </svg>
    ),
    // ── Monitoring & Observability ──────────────────────────────────
    monitoring: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
    ),
    logging: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
        </svg>
    ),
    alerting: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
    ),
    metrics: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M18 20V10M12 20V4M6 20v-6" />
        </svg>
    ),
    // ── AI / ML ────────────────────────────────────────────────────
    mlmodel: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M13 6h3a2 2 0 0 1 2 2v7M11 18H8a2 2 0 0 1-2-2V9" />
        </svg>
    ),
    // ── Flow Control ───────────────────────────────────────────────
    decision: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M12 2l10 10-10 10L2 12z" />
        </svg>
    ),
    loop: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </svg>
    ),
    parallel: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M8 3v18M16 3v18M3 8h18M3 16h18" />
        </svg>
    ),
    start_end: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="2" y="7" width="20" height="10" rx="5" />
        </svg>
    ),
    sync: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M23 4v6h-6" /><path d="M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
    ),
    timer: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
        </svg>
    ),
    // ── Annotations ────────────────────────────────────────────────
    note: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
    ),
    zone: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <rect x="2" y="2" width="20" height="20" rx="2" strokeDasharray="4 2" />
        </svg>
    ),
    label: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><circle cx="7" cy="7" r="1" fill="currentColor" />
        </svg>
    ),
};

// ═══════════════════════════════════════════════════════════════════
// THEME COLORS — Per node type with glow colors
// ═══════════════════════════════════════════════════════════════════
const NODE_THEMES: Record<string, { bg: string; border: string; text: string; accent: string }> = {
    // Clients
    client: { bg: "bg-slate-800", border: "border-slate-500", text: "text-slate-300", accent: "bg-slate-500" },
    mobile: { bg: "bg-slate-800", border: "border-slate-500", text: "text-slate-300", accent: "bg-slate-500" },
    browser: { bg: "bg-slate-800", border: "border-slate-500", text: "text-slate-300", accent: "bg-slate-500" },
    iot: { bg: "bg-slate-800", border: "border-slate-400", text: "text-slate-300", accent: "bg-slate-400" },
    users: { bg: "bg-slate-800", border: "border-slate-400", text: "text-slate-300", accent: "bg-slate-400" },
    // Networking
    loadbalancer: { bg: "bg-violet-950", border: "border-violet-500", text: "text-violet-300", accent: "bg-violet-500" },
    gateway: { bg: "bg-indigo-950", border: "border-indigo-500", text: "text-indigo-300", accent: "bg-indigo-500" },
    dns: { bg: "bg-sky-950", border: "border-sky-500", text: "text-sky-300", accent: "bg-sky-500" },
    cdn: { bg: "bg-cyan-950", border: "border-cyan-500", text: "text-cyan-300", accent: "bg-cyan-500" },
    firewall: { bg: "bg-red-950", border: "border-red-500", text: "text-red-300", accent: "bg-red-500" },
    proxy: { bg: "bg-purple-950", border: "border-purple-500", text: "text-purple-300", accent: "bg-purple-500" },
    // Compute
    server: { bg: "bg-blue-950", border: "border-blue-500", text: "text-blue-300", accent: "bg-blue-500" },
    microservice: { bg: "bg-teal-950", border: "border-teal-500", text: "text-teal-300", accent: "bg-teal-500" },
    container: { bg: "bg-blue-950", border: "border-blue-400", text: "text-blue-300", accent: "bg-blue-400" },
    kubernetes: { bg: "bg-blue-950", border: "border-blue-400", text: "text-blue-300", accent: "bg-blue-400" },
    serverless: { bg: "bg-amber-950", border: "border-amber-500", text: "text-amber-300", accent: "bg-amber-500" },
    worker: { bg: "bg-zinc-800", border: "border-zinc-500", text: "text-zinc-300", accent: "bg-zinc-500" },
    // Data Stores
    database: { bg: "bg-emerald-950", border: "border-emerald-500", text: "text-emerald-300", accent: "bg-emerald-500" },
    nosql: { bg: "bg-green-950", border: "border-green-500", text: "text-green-300", accent: "bg-green-500" },
    cache: { bg: "bg-amber-950", border: "border-amber-500", text: "text-amber-300", accent: "bg-amber-500" },
    storage: { bg: "bg-pink-950", border: "border-pink-500", text: "text-pink-300", accent: "bg-pink-500" },
    search: { bg: "bg-yellow-950", border: "border-yellow-500", text: "text-yellow-300", accent: "bg-yellow-500" },
    datalake: { bg: "bg-lime-950", border: "border-lime-500", text: "text-lime-300", accent: "bg-lime-500" },
    // Messaging
    queue: { bg: "bg-orange-950", border: "border-orange-500", text: "text-orange-300", accent: "bg-orange-500" },
    eventbus: { bg: "bg-orange-950", border: "border-orange-400", text: "text-orange-300", accent: "bg-orange-400" },
    pubsub: { bg: "bg-rose-950", border: "border-rose-500", text: "text-rose-300", accent: "bg-rose-500" },
    stream: { bg: "bg-fuchsia-950", border: "border-fuchsia-500", text: "text-fuchsia-300", accent: "bg-fuchsia-500" },
    websocket: { bg: "bg-violet-950", border: "border-violet-400", text: "text-violet-300", accent: "bg-violet-400" },
    // Security
    auth: { bg: "bg-yellow-950", border: "border-yellow-600", text: "text-yellow-300", accent: "bg-yellow-600" },
    oauth: { bg: "bg-yellow-950", border: "border-yellow-500", text: "text-yellow-300", accent: "bg-yellow-500" },
    encryption: { bg: "bg-yellow-950", border: "border-yellow-500", text: "text-yellow-300", accent: "bg-yellow-500" },
    // Monitoring
    monitoring: { bg: "bg-lime-950", border: "border-lime-500", text: "text-lime-300", accent: "bg-lime-500" },
    logging: { bg: "bg-lime-950", border: "border-lime-400", text: "text-lime-300", accent: "bg-lime-400" },
    alerting: { bg: "bg-red-950", border: "border-red-400", text: "text-red-300", accent: "bg-red-400" },
    metrics: { bg: "bg-lime-950", border: "border-lime-500", text: "text-lime-300", accent: "bg-lime-500" },
    // AI/ML
    mlmodel: { bg: "bg-purple-950", border: "border-purple-500", text: "text-purple-300", accent: "bg-purple-500" },
    // Flow Control
    decision: { bg: "bg-yellow-900", border: "border-yellow-400", text: "text-yellow-300", accent: "bg-yellow-400" },
    loop: { bg: "bg-sky-900", border: "border-sky-400", text: "text-sky-300", accent: "bg-sky-400" },
    parallel: { bg: "bg-teal-900", border: "border-teal-400", text: "text-teal-300", accent: "bg-teal-400" },
    start_end: { bg: "bg-emerald-900", border: "border-emerald-400", text: "text-emerald-300", accent: "bg-emerald-400" },
    sync: { bg: "bg-cyan-900", border: "border-cyan-400", text: "text-cyan-300", accent: "bg-cyan-400" },
    timer: { bg: "bg-orange-900", border: "border-orange-400", text: "text-orange-300", accent: "bg-orange-400" },
    // Annotations
    note: { bg: "bg-slate-800", border: "border-slate-600", text: "text-slate-400", accent: "bg-slate-600" },
    zone: { bg: "bg-slate-900/50", border: "border-slate-600", text: "text-slate-500", accent: "bg-slate-600" },
    label: { bg: "bg-slate-800", border: "border-slate-600", text: "text-slate-400", accent: "bg-slate-600" },
};

// ═══════════════════════════════════════════════════════════════════
// NODE CATALOG — Organized by category
// ═══════════════════════════════════════════════════════════════════
export interface NodeCatalogItem {
    type: string;
    label: string;
    description: string;
    technologies?: string[];    // e.g. ["AWS S3", "GCS", "Azure Blob"]
}

export interface NodeCatalogCategory {
    name: string;
    emoji: string;
    items: NodeCatalogItem[];
}

export const NODE_CATEGORIES: NodeCatalogCategory[] = [
    {
        name: "Clients & Users",
        emoji: "👤",
        items: [
            { type: "client", label: "Desktop Client", description: "Web browser" },
            { type: "mobile", label: "Mobile Client", description: "iOS / Android" },
            { type: "browser", label: "Web App", description: "SPA, SSR" },
            { type: "iot", label: "IoT Device", description: "Sensors, Edge" },
            { type: "users", label: "User Group", description: "Concurrent users" },
        ],
    },
    {
        name: "Networking",
        emoji: "🌐",
        items: [
            { type: "dns", label: "DNS", description: "Name resolution", technologies: ["Route 53", "CloudDNS", "Cloudflare DNS"] },
            { type: "cdn", label: "CDN", description: "Content delivery", technologies: ["CloudFront", "Cloudflare", "Akamai", "Fastly"] },
            { type: "loadbalancer", label: "Load Balancer", description: "Traffic splitter", technologies: ["Nginx", "HAProxy", "AWS ALB", "GCP LB"] },
            { type: "gateway", label: "API Gateway", description: "Rate limit & route", technologies: ["Kong", "AWS API GW", "Apigee", "Envoy"] },
            { type: "firewall", label: "Firewall / WAF", description: "Security filter", technologies: ["AWS WAF", "Cloudflare WAF", "Palo Alto"] },
            { type: "proxy", label: "Reverse Proxy", description: "SSL termination", technologies: ["Nginx", "Traefik", "Caddy", "HAProxy"] },
        ],
    },
    {
        name: "Compute",
        emoji: "⚙️",
        items: [
            { type: "server", label: "App Server", description: "Application tier", technologies: ["Node.js", "Go", "Java Spring", "Python Django", ".NET"] },
            { type: "microservice", label: "Microservice", description: "Bounded context", technologies: ["gRPC", "REST", "GraphQL"] },
            { type: "container", label: "Container", description: "Containerized app", technologies: ["Docker", "Podman", "containerd"] },
            { type: "kubernetes", label: "K8s Cluster", description: "Orchestration", technologies: ["EKS", "GKE", "AKS", "k3s"] },
            { type: "serverless", label: "Serverless", description: "FaaS / Event", technologies: ["AWS Lambda", "Cloud Functions", "Azure Functions", "Vercel"] },
            { type: "worker", label: "Worker / Cron", description: "Background jobs", technologies: ["Celery", "Bull MQ", "SQS Worker", "Cloud Tasks"] },
        ],
    },
    {
        name: "Data Stores",
        emoji: "🗄️",
        items: [
            { type: "database", label: "SQL Database", description: "Relational", technologies: ["PostgreSQL", "MySQL", "CockroachDB", "Aurora", "Cloud SQL"] },
            { type: "nosql", label: "NoSQL Database", description: "Document / KV", technologies: ["MongoDB", "DynamoDB", "Cassandra", "Firestore", "CosmosDB"] },
            { type: "cache", label: "Cache", description: "In-memory KV", technologies: ["Redis", "Memcached", "Hazelcast", "ElastiCache"] },
            { type: "storage", label: "Object Storage", description: "Blob storage", technologies: ["AWS S3", "GCS", "Azure Blob", "MinIO", "R2"] },
            { type: "search", label: "Search Engine", description: "Full-text search", technologies: ["Elasticsearch", "OpenSearch", "Algolia", "MeiliSearch", "Typesense"] },
            { type: "datalake", label: "Data Lake / DW", description: "Analytics store", technologies: ["BigQuery", "Redshift", "Snowflake", "Databricks", "S3 + Athena"] },
        ],
    },
    {
        name: "Messaging & Events",
        emoji: "📨",
        items: [
            { type: "queue", label: "Message Queue", description: "Async processing", technologies: ["Kafka", "RabbitMQ", "SQS", "NATS", "Pulsar"] },
            { type: "eventbus", label: "Event Bus", description: "Event routing", technologies: ["EventBridge", "Kafka", "NATS JetStream"] },
            { type: "pubsub", label: "Pub/Sub", description: "Fan-out pattern", technologies: ["Google Pub/Sub", "SNS", "Redis Pub/Sub", "NATS"] },
            { type: "stream", label: "Event Stream", description: "Real-time data", technologies: ["Kafka Streams", "Kinesis", "Flink"] },
            { type: "websocket", label: "WebSocket", description: "Bidirectional", technologies: ["Socket.io", "ws", "Pusher", "Ably"] },
        ],
    },
    {
        name: "Security & Auth",
        emoji: "🔒",
        items: [
            { type: "auth", label: "Auth Service", description: "AuthN / AuthZ", technologies: ["Auth0", "Clerk", "Firebase Auth", "Keycloak", "Cognito"] },
            { type: "oauth", label: "OAuth / SSO", description: "Federation", technologies: ["OAuth 2.0", "SAML", "OpenID Connect"] },
            { type: "encryption", label: "Encryption", description: "KMS / Secrets", technologies: ["AWS KMS", "Vault", "SOPS", "GCP KMS"] },
        ],
    },
    {
        name: "Observability",
        emoji: "📊",
        items: [
            { type: "monitoring", label: "Monitoring", description: "Health checks", technologies: ["Prometheus", "Datadog", "New Relic", "Grafana"] },
            { type: "logging", label: "Logging", description: "Log aggregation", technologies: ["ELK Stack", "Loki", "CloudWatch", "Splunk"] },
            { type: "alerting", label: "Alerting", description: "Incident alerts", technologies: ["PagerDuty", "OpsGenie", "Grafana Alerts"] },
            { type: "metrics", label: "Metrics / APM", description: "Performance", technologies: ["Prometheus", "Datadog APM", "Jaeger", "OpenTelemetry"] },
        ],
    },
    {
        name: "AI / ML",
        emoji: "🤖",
        items: [
            { type: "mlmodel", label: "ML Model / LLM", description: "Inference", technologies: ["SageMaker", "Vertex AI", "Bedrock", "OpenAI API", "HuggingFace"] },
        ],
    },
    {
        name: "Flow Control",
        emoji: "🔀",
        items: [
            { type: "decision", label: "If / Decision", description: "Branch logic" },
            { type: "loop", label: "Loop / Retry", description: "Iteration" },
            { type: "parallel", label: "Parallel / Fork", description: "Concurrent exec" },
            { type: "start_end", label: "Start / End", description: "Boundary" },
            { type: "sync", label: "Sync / Join", description: "Synchronize" },
            { type: "timer", label: "Timer / Scheduler", description: "Cron, delay" },
        ],
    },
    {
        name: "Annotations",
        emoji: "📝",
        items: [
            { type: "note", label: "Comment / Note", description: "Add context" },
            { type: "zone", label: "Zone / Region", description: "Group area" },
            { type: "label", label: "Label / Tag", description: "Mark component" },
        ],
    },
];

// Flat catalog for backward compat
export const NODE_CATALOG = NODE_CATEGORIES.flatMap(cat => cat.items);

// ═══════════════════════════════════════════════════════════════════
// GENERIC SYSTEM DESIGN NODE COMPONENT
// ═══════════════════════════════════════════════════════════════════
function SystemDesignNode({ data, selected }: NodeProps) {
    const nodeType = (data.nodeType as string) || "server";
    const theme = NODE_THEMES[nodeType] || NODE_THEMES.server;
    const icon = icons[nodeType] || icons.server;
    const label = (data.label as string) || "Component";
    const detail = (data.detail as string) || "";
    const techs = (data.technologies as string[]) || [];

    // Special shapes
    const isDecision = nodeType === "decision";
    const isStartEnd = nodeType === "start_end";
    const isZone = nodeType === "zone";

    if (isZone) {
        return (
            <div className={`rounded-xl border-2 border-dashed ${theme.border} bg-slate-900/30 px-6 py-4 min-w-[200px] min-h-[120px]`}>
                <Handle type="target" position={Position.Top} className="!w-3 !h-3 !rounded-full !bg-slate-600 !border-2 !border-slate-900" />
                <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !rounded-full !bg-slate-600 !border-2 !border-slate-900" />
                <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{label}</span>
            </div>
        );
    }

    return (
        <div className={`
            group relative border-2 ${theme.border} ${theme.bg}
            ${isDecision ? "rotate-0 px-4 py-3" : isStartEnd ? "rounded-full px-5 py-3" : "rounded-xl px-4 py-3"}
            min-w-[140px] max-w-[220px]
            shadow-lg shadow-black/30
            hover:shadow-xl hover:shadow-black/40
            transition-all duration-200
            hover:scale-[1.02]
            ${selected ? "ring-2 ring-white/40 ring-offset-2 ring-offset-black" : ""}
            ${isDecision ? "rounded-xl" : ""}
        `}>
            {/* Handles — 4 directions */}
            <Handle type="target" position={Position.Top}
                className={`!w-3 !h-3 !rounded-full ${theme.accent} !border-2 !border-slate-900`} />
            <Handle type="source" position={Position.Bottom}
                className={`!w-3 !h-3 !rounded-full ${theme.accent} !border-2 !border-slate-900`} />
            <Handle type="target" position={Position.Left} id="left"
                className={`!w-3 !h-3 !rounded-full ${theme.accent} !border-2 !border-slate-900`} />
            <Handle type="source" position={Position.Right} id="right"
                className={`!w-3 !h-3 !rounded-full ${theme.accent} !border-2 !border-slate-900`} />

            {/* Content */}
            <div className="flex items-center gap-2.5">
                <div className={`${theme.text} opacity-70 group-hover:opacity-100 transition-opacity shrink-0`}>
                    {icon}
                </div>
                <div className="min-w-0 flex-1">
                    <div className={`font-semibold text-xs leading-tight ${theme.text} truncate`}>
                        {label}
                    </div>
                    {detail && (
                        <div className="text-[9px] text-slate-500 truncate mt-0.5">{detail}</div>
                    )}
                </div>
            </div>

            {/* Technology tags */}
            {techs.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                    {techs.slice(0, 2).map((t, i) => (
                        <span key={i} className="text-[8px] bg-white/5 border border-white/10 text-slate-400 px-1.5 py-0.5 rounded-md">
                            {t}
                        </span>
                    ))}
                    {techs.length > 2 && (
                        <span className="text-[8px] text-slate-600">+{techs.length - 2}</span>
                    )}
                </div>
            )}

            {/* Glow on hover */}
            <div className={`absolute inset-0 ${isStartEnd ? "rounded-full" : "rounded-xl"} opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none ${theme.accent}`} />
        </div>
    );
}

export default memo(SystemDesignNode);

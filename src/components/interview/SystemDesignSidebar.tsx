"use client";

import React, { useState } from "react";
import { NODE_CATEGORIES, type NodeCatalogCategory } from "./SystemDesignNode";
import { ChevronDown, ChevronRight, Search, Trash2, X } from "lucide-react";

interface SystemDesignSidebarProps {
    isCollapsed: boolean;
    onToggle: () => void;
    onDeleteSelected?: () => void;
    hasSelection?: boolean;
}

// ── Color mapping per category ──────────────────────────────────────
const CATEGORY_COLORS: Record<string, string> = {
    "Clients & Users": "text-slate-400",
    "Networking": "text-violet-400",
    "Compute": "text-blue-400",
    "Data Stores": "text-emerald-400",
    "Messaging & Events": "text-orange-400",
    "Security & Auth": "text-yellow-400",
    "Observability": "text-lime-400",
    "AI / ML": "text-purple-400",
    "Flow Control": "text-sky-400",
    "Annotations": "text-slate-500",
};

const DOT_COLORS: Record<string, string> = {
    "Clients & Users": "bg-slate-500",
    "Networking": "bg-violet-500",
    "Compute": "bg-blue-500",
    "Data Stores": "bg-emerald-500",
    "Messaging & Events": "bg-orange-500",
    "Security & Auth": "bg-yellow-500",
    "Observability": "bg-lime-500",
    "AI / ML": "bg-purple-500",
    "Flow Control": "bg-sky-500",
    "Annotations": "bg-slate-600",
};

export default function SystemDesignSidebar({ isCollapsed, onToggle, onDeleteSelected, hasSelection }: SystemDesignSidebarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
        new Set(["Networking", "Compute", "Data Stores"])
    );

    const toggleCategory = (name: string) => {
        setExpandedCategories(prev => {
            const next = new Set(prev);
            if (next.has(name)) next.delete(name);
            else next.add(name);
            return next;
        });
    };

    const onDragStart = (event: React.DragEvent, nodeType: string, label: string, techs: string[]) => {
        event.dataTransfer.setData("application/reactflow-type", nodeType);
        event.dataTransfer.setData("application/reactflow-label", label);
        event.dataTransfer.setData("application/reactflow-techs", JSON.stringify(techs));
        event.dataTransfer.effectAllowed = "move";
    };

    // Filter categories/items by search
    const filteredCategories: NodeCatalogCategory[] = searchQuery.trim()
        ? NODE_CATEGORIES.map(cat => ({
            ...cat,
            items: cat.items.filter(item =>
                item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.technologies?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
            )
        })).filter(cat => cat.items.length > 0)
        : NODE_CATEGORIES;

    if (isCollapsed) {
        return (
            <div className="absolute top-4 left-4 z-50 flex flex-col gap-2">
                <button
                    onClick={onToggle}
                    className="bg-slate-900/90 backdrop-blur border border-slate-700 rounded-lg p-2.5 hover:bg-slate-800 transition-colors shadow-lg"
                    title="Show Components"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-slate-400">
                        <rect x="3" y="3" width="7" height="7" rx="1" />
                        <rect x="14" y="3" width="7" height="7" rx="1" />
                        <rect x="3" y="14" width="7" height="7" rx="1" />
                        <rect x="14" y="14" width="7" height="7" rx="1" />
                    </svg>
                </button>
                {/* Delete button when collapsed */}
                {hasSelection && (
                    <button
                        onClick={onDeleteSelected}
                        className="bg-rose-900/80 backdrop-blur border border-rose-500/50 rounded-lg p-2.5 hover:bg-rose-800 transition-colors shadow-lg"
                        title="Delete Selected (Del)"
                    >
                        <Trash2 size={18} className="text-rose-400" />
                    </button>
                )}
            </div>
        );
    }

    return (
        <div className="absolute top-4 left-4 z-50 w-56 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 shrink-0">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Components</span>
                <div className="flex items-center gap-1">
                    {/* Delete button */}
                    {hasSelection && (
                        <button
                            onClick={onDeleteSelected}
                            className="p-1.5 rounded bg-rose-900/50 hover:bg-rose-800 text-rose-400 transition-colors"
                            title="Delete Selected (Del)"
                        >
                            <Trash2 size={13} />
                        </button>
                    )}
                    <button
                        onClick={onToggle}
                        className="p-1.5 rounded hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-colors"
                    >
                        <X size={14} />
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="px-2 py-2 border-b border-slate-800/50 shrink-0">
                <div className="flex items-center gap-2 bg-slate-800/60 rounded-lg px-2.5 py-1.5 border border-slate-700/50 focus-within:border-indigo-500/50">
                    <Search size={12} className="text-slate-500 shrink-0" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search (e.g. Redis, S3...)"
                        className="bg-transparent text-[11px] text-slate-300 outline-none w-full placeholder-slate-600"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery("")} className="text-slate-500 hover:text-slate-300">
                            <X size={11} />
                        </button>
                    )}
                </div>
            </div>

            {/* Categories */}
            <div className="overflow-y-auto flex-1 custom-scrollbar">
                {filteredCategories.map((cat) => {
                    const isExpanded = expandedCategories.has(cat.name) || searchQuery.trim() !== "";
                    const catColor = CATEGORY_COLORS[cat.name] || "text-slate-400";
                    const dotColor = DOT_COLORS[cat.name] || "bg-slate-500";

                    return (
                        <div key={cat.name}>
                            {/* Category header */}
                            <button
                                onClick={() => toggleCategory(cat.name)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-slate-800/50 transition-colors"
                            >
                                {isExpanded
                                    ? <ChevronDown size={12} className="text-slate-600" />
                                    : <ChevronRight size={12} className="text-slate-600" />
                                }
                                <span className="text-[9px]">{cat.emoji}</span>
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${catColor}`}>
                                    {cat.name}
                                </span>
                                <span className="text-[9px] text-slate-600 ml-auto">{cat.items.length}</span>
                            </button>

                            {/* Items */}
                            {isExpanded && (
                                <div className="px-2 pb-1 space-y-0.5">
                                    {cat.items.map((item) => (
                                        <div
                                            key={item.type}
                                            draggable
                                            onDragStart={(e) => onDragStart(e, item.type, item.label, item.technologies || [])}
                                            className="flex items-start gap-2 px-2 py-1.5 rounded-lg cursor-grab
                                                border border-transparent hover:border-slate-700 hover:bg-slate-800/40
                                                transition-all duration-100 active:scale-95 active:cursor-grabbing"
                                        >
                                            <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                                            <div className="min-w-0 flex-1">
                                                <div className="text-[11px] font-medium text-slate-300 truncate">{item.label}</div>
                                                <div className="text-[9px] text-slate-600 truncate">{item.description}</div>
                                                {/* Technology badges */}
                                                {item.technologies && item.technologies.length > 0 && (
                                                    <div className="flex flex-wrap gap-0.5 mt-0.5">
                                                        {item.technologies.slice(0, 3).map((t, i) => (
                                                            <span key={i} className="text-[7px] bg-white/5 text-slate-500 px-1 py-0 rounded">
                                                                {t}
                                                            </span>
                                                        ))}
                                                        {item.technologies.length > 3 && (
                                                            <span className="text-[7px] text-slate-600">+{item.technologies.length - 3}</span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="px-3 py-1.5 border-t border-slate-800 shrink-0">
                <p className="text-[8px] text-slate-600 text-center">
                    Drag to canvas · Del to delete · Search by technology
                </p>
            </div>
        </div>
    );
}

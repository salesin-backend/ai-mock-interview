"use client";

import React, { useState, type ReactNode } from "react";
import { FolderTree, MessageSquare } from "lucide-react";

interface SplitScreenLayoutProps {
    chatPanel: ReactNode;
    fileExplorerPanel: ReactNode;
    editorPanel: ReactNode;
    terminalPanel: ReactNode;
    headerBar: ReactNode;
}

type LeftPanelTab = "interview" | "files";

export default function SplitScreenLayout({
    chatPanel,
    fileExplorerPanel,
    editorPanel,
    terminalPanel,
    headerBar,
}: SplitScreenLayoutProps) {
    const [activeTab, setActiveTab] = useState<LeftPanelTab>("interview");

    return (
        <div className="flex flex-col h-screen bg-[#0a0a14] overflow-hidden">
            {/* Top: Header Bar (Timer + Proctoring) */}
            {headerBar}

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left Panel: Tabbed (Interview Chat | File Explorer) */}
                <div className="w-full md:w-[340px] shrink-0 flex flex-col border-r border-slate-800 bg-[#111127]">
                    {/* Tab Switcher */}
                    <div className="flex border-b border-slate-800 shrink-0">
                        <button
                            onClick={() => setActiveTab("interview")}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${activeTab === "interview"
                                    ? "text-blue-400 border-b-2 border-blue-500 bg-blue-500/5"
                                    : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                                }`}
                        >
                            <MessageSquare size={13} />
                            Interview
                        </button>
                        <button
                            onClick={() => setActiveTab("files")}
                            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors ${activeTab === "files"
                                    ? "text-blue-400 border-b-2 border-blue-500 bg-blue-500/5"
                                    : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                                }`}
                        >
                            <FolderTree size={13} />
                            Files
                        </button>
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 overflow-y-auto overflow-x-hidden p-3">
                        {activeTab === "interview" ? chatPanel : fileExplorerPanel}
                    </div>
                </div>

                {/* Right Panel: Editor + Terminal */}
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    {/* Editor Area */}
                    <div className="flex-1 overflow-hidden">
                        {editorPanel}
                    </div>

                    {/* Terminal (collapsible bottom) */}
                    <div className="h-[200px] shrink-0 border-t border-slate-800 bg-[#0f0f1e] overflow-hidden">
                        {terminalPanel}
                    </div>
                </div>
            </div>
        </div>
    );
}

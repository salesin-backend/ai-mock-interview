"use client";

import React, { useState } from "react";
import { LayoutDashboard, PieChart, Trophy } from "lucide-react";

interface DashboardTabsProps {
    overviewContent: React.ReactNode;
    analyticsContent: React.ReactNode;
    achievementsContent: React.ReactNode;
}

export function DashboardTabs({ overviewContent, analyticsContent, achievementsContent }: DashboardTabsProps) {
    const [activeTab, setActiveTab] = useState<"overview" | "analytics" | "achievements">("overview");

    return (
        <div className="w-full flex flex-col">
            <div className="flex space-x-2 bg-slate-900/60 p-2 rounded-2xl border border-white/5 w-fit mb-10 shadow-inner backdrop-blur-md">
                {[
                    { id: "overview", label: "Overview", icon: LayoutDashboard },
                    { id: "analytics", label: "Analytics", icon: PieChart },
                    { id: "achievements", label: "Achievements", icon: Trophy }
                ].map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center space-x-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === tab.id
                                    ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-500/25"
                                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                                }`}
                        >
                            <Icon size={16} />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            <div className="w-full animate-fade-in transition-all duration-500 ease-in-out">
                {activeTab === "overview" && overviewContent}
                {activeTab === "analytics" && analyticsContent}
                {activeTab === "achievements" && achievementsContent}
            </div>
        </div>
    );
}

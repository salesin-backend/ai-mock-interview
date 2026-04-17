"use client";

import React from "react";
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    ResponsiveContainer
} from 'recharts';

interface AnalyticsChartsProps {
    aiFluency: number;
    technical: number;
    trust: number;
}

export function AnalyticsCharts({ aiFluency, technical, trust }: AnalyticsChartsProps) {
    const currentScoreData = [
        { subject: 'Technical Accuracy', A: technical, fullMark: 100 },
        { subject: 'Communication', A: 92, fullMark: 100 }, // Mock
        { subject: 'System Design', A: 78, fullMark: 100 }, // Mock 
        { subject: 'AI Fluency', A: aiFluency, fullMark: 100 },
        { subject: 'Trust Rating', A: trust, fullMark: 100 },
    ];

    return (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 lg:col-span-2 flex flex-col items-center">
            <h2 className="text-lg font-semibold text-slate-300 w-full mb-2">Skill Breakdown</h2>
            <div className="w-full h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={currentScoreData}>
                        <PolarGrid stroke="#334155" />
                        <PolarAngleAxis
                            dataKey="subject"
                            tick={{ fill: '#94a3b8', fontSize: 13, fontWeight: 500 }}
                        />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#475569' }} />
                        <Radar
                            name="Score"
                            dataKey="A"
                            stroke="#818cf8"
                            strokeWidth={2}
                            fill="#818cf8"
                            fillOpacity={0.4}
                        />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

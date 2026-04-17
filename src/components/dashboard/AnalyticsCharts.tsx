"use client";

import React from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AnalyticsChartsProps {
    chartData: { name: string; trustScore: number; aiScore: number }[];
}

export function AnalyticsCharts({ chartData }: AnalyticsChartsProps) {
    if (!chartData || chartData.length === 0) {
        return (
            <Card className="glass rounded-2xl border-white/5 w-full shadow-lg">
                <CardContent className="p-10 text-center">
                    <p className="text-muted-foreground text-lg">Not enough data to display charts yet. Complete some active interviews!</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="glass rounded-2xl border-white/5 w-full shadow-xl">
            <CardHeader>
                <CardTitle className="text-xl text-slate-200 tracking-wide">Performance Over Time</CardTitle>
            </CardHeader>
            <CardContent className="h-[400px] w-full pt-4 pb-6">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
                        <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <YAxis stroke="#94a3b8" domain={[0, 100]} tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                            itemStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                            cursor={{ stroke: '#ffffff20', strokeWidth: 2 }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        <Line
                            type="monotone"
                            dataKey="aiScore"
                            name="AI Collab Score"
                            stroke="#a855f7"
                            strokeWidth={4}
                            dot={{ r: 5, strokeWidth: 2, fill: '#0f172a' }}
                            activeDot={{ r: 8, stroke: '#a855f7', strokeWidth: 2, fill: '#fff' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="trustScore"
                            name="Focus/Trust Score"
                            stroke="#3b82f6"
                            strokeWidth={4}
                            dot={{ r: 5, strokeWidth: 2, fill: '#0f172a' }}
                            activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 2, fill: '#fff' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}

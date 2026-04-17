import React from "react";
import { ArrowLeft, Activity, Mic2, AlertCircle, TrendingUp, Award, ShieldAlert, Code } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { createClerkSupabaseClient } from "@/lib/supabase/client";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AnalyticsCharts } from "./analytics-charts";

export default async function AnalyticsDashboard({ params }: { params: { sessionId: string } }) {
    const { sessionId } = params;
    const { userId, getToken } = await auth();

    if (!userId) {
        redirect("/sign-in");
    }

    const token = await getToken({ template: "supabase" });
    if (!token) {
        return <div>Error: Missing Supabase token</div>;
    }

    const supabase = createClerkSupabaseClient(token);

    // --- MOCK VOCAL DATA (Future integration point) ---
    const vocalMetrics = {
        wpm: 145, // Words Per Minute
        pitchStability: 88,
        fillerWords: [
            { word: "um", count: 12 },
            { word: "like", count: 8 },
            { word: "you know", count: 3 }
        ]
    };
    const totalFillerCount = vocalMetrics.fillerWords.reduce((acc, curr) => acc + curr.count, 0);

    // Fetch metrics for this specific session
    const { data: metricsData, error } = await supabase
        .from('interview_metrics')
        .select(`
            trust_score,
            ai_collaboration_score,
            code_correctness,
            feedback,
            prompts,
            interview_sessions (role, company, seniority)
        `)
        .eq('session_id', sessionId)
        .single();

    if (error || !metricsData) {
        return (
            <div className="min-h-screen bg-[#0d1117] flex flex-col items-center justify-center text-slate-200">
                <ShieldAlert size={48} className="text-rose-500 mb-4" />
                <h2 className="text-xl font-bold">Session Not Found or Unauthorized</h2>
                <p className="text-slate-400 mt-2">You don't have permission to view this interview session.</p>
                <Link href="/dashboard" className="mt-6 text-indigo-400 hover:text-indigo-300 flex items-center gap-2">
                    <ArrowLeft size={16} /> Back to Dashboard
                </Link>
            </div>
        );
    }

    const overallScore = Math.round(
        ((metricsData.trust_score || 100) +
            (metricsData.ai_collaboration_score || 80) +
            ((metricsData.code_correctness || 8) * 10)) / 3
    );

    const sessionMeta = metricsData.interview_sessions?.[0] || { role: "Engineer", company: "Company" };

    return (
        <div className="min-h-screen bg-[#0d1117] text-slate-200 font-sans selection:bg-indigo-500/30">
            {/* Header */}
            <header className="border-b border-white/5 bg-slate-900/50 min-h-[70px] flex items-center px-6 sticky top-0 z-50 backdrop-blur-md">
                <div className="flex items-center gap-4">
                    <Link
                        href='/dashboard'
                        className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
                    >
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                            {sessionMeta.role} at {sessionMeta.company}
                        </h1>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">Session: {sessionId}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-6 lg:p-10 space-y-8">

                {/* Top Row: Core Score & Radar */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Overall Score Summary */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 lg:p-8 flex flex-col justify-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                        <div className="flex items-center gap-3 mb-4 text-indigo-400">
                            <Award size={24} />
                            <h2 className="text-lg font-semibold text-slate-300">Overall Rating</h2>
                        </div>

                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-7xl font-bold tracking-tight text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                                {overallScore}
                            </span>
                            <span className="text-slate-500 text-xl font-semibold mb-2">/ 100</span>
                        </div>

                        <p className="text-slate-400 text-sm leading-relaxed mt-4">
                            {metricsData.feedback || "Your interview performance has been recorded."}
                        </p>
                    </div>

                    <AnalyticsCharts
                        aiFluency={metricsData.ai_collaboration_score || 80}
                        technical={overallScore}
                        trust={metricsData.trust_score || 100}
                    />
                    <AnalyticsCharts
                        aiFluency={metricsData.ai_collaboration_score || 80}
                        technical={overallScore}
                        trust={metricsData.trust_score || 100}
                    />
                </div>

                {/* Bottom Row: Vocal Analytics, Historical Trend & Security */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Vocal Analysis Widget */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-6 text-purple-400">
                            <Mic2 size={22} />
                            <h2 className="text-lg font-semibold text-slate-300">Vocal Delivery Analysis</h2>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            {/* WPM Gauge */}
                            <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-4 flex flex-col items-center text-center">
                                <Activity className="text-emerald-400 mb-2" size={20} />
                                <span className="text-3xl font-bold text-white tracking-tight">{vocalMetrics.wpm}</span>
                                <span className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Words / Min</span>
                                <div className="mt-2 text-[11px] text-emerald-400/80 bg-emerald-400/10 px-2 py-0.5 rounded-full">Optimal Pace</div>
                            </div>

                            {/* Pitch Stability */}
                            <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-4 flex flex-col items-center text-center">
                                <TrendingUp className="text-amber-400 mb-2" size={20} />
                                <span className="text-3xl font-bold text-white tracking-tight">{vocalMetrics.pitchStability}%</span>
                                <span className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Pitch Stability</span>
                                <div className="mt-2 text-[11px] text-amber-400/80 bg-amber-400/10 px-2 py-0.5 rounded-full">Steady Tone</div>
                            </div>
                        </div>

                        {/* Filler Words */}
                        <div className="mt-6 border-t border-slate-800 pt-6">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Filler Words Detected</span>
                                <span className="flex items-center gap-1.5 text-xs font-bold text-rose-400 bg-rose-400/10 px-2 py-1 rounded-md">
                                    <AlertCircle size={14} /> Total: {totalFillerCount}
                                </span>
                            </div>

                            <div className="space-y-3">
                                {vocalMetrics.fillerWords.map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between">
                                        <span className="text-sm text-slate-300 font-mono bg-slate-800 px-2 py-0.5 rounded">"{item.word}"</span>
                                        <div className="flex-1 mx-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-rose-500/80 rounded-full"
                                                style={{ width: `${Math.min((item.count / 20) * 100, 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-semibold text-slate-400 w-6 text-right">{item.count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Security Widget */}
                    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center gap-3 mb-6 flex-wrap">
                            <div className={`p-2 rounded-lg ${metricsData.trust_score && metricsData.trust_score < 70 ? 'bg-rose-500/20 text-rose-400' : 'bg-green-500/20 text-green-400'}`}>
                                <ShieldAlert size={22} />
                            </div>
                            <h2 className="text-lg font-semibold text-slate-300">Security & Integration</h2>
                        </div>

                        <div className="flex flex-col items-center justify-center mb-6">
                            <div className={`relative w-28 h-28 flex items-center justify-center rounded-full border-4 ${metricsData.trust_score && metricsData.trust_score < 70 ? 'border-rose-500/30 bg-rose-500/10' : 'border-green-500/30 bg-green-500/10'} mb-3`}>
                                <span className="text-4xl font-bold text-white tracking-tight">{metricsData.trust_score}<span className={`text-lg ${metricsData.trust_score && metricsData.trust_score < 70 ? 'text-rose-400' : 'text-green-400'}`}>/100</span></span>
                            </div>
                            <span className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Trust Score</span>
                        </div>

                        <div className="space-y-4 border-t border-slate-800 pt-5">
                            <div className="flex justify-between items-center text-sm mb-2">
                                <span className="text-slate-400"><Code className="inline-block mr-2" size={16} />AI Copilot Interactions</span>
                                <span className="text-indigo-400 font-mono font-bold">{metricsData.prompts ? (Object.keys(metricsData.prompts).length) : 0} logs</span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

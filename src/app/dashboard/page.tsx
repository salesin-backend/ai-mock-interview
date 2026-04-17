import { currentUser } from "@clerk/nextjs/server";
import { Navbar } from "@/components/navbar";
import { SessionConfigForm } from "@/components/session-config-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { ArrowRight, Server, Star } from "lucide-react";

import { getDashboardData } from "@/actions/dashboard";
import { DashboardTabs } from "@/components/dashboard/DashboardTabs";
import { BadgesDisplay } from "@/components/dashboard/BadgesDisplay";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";

export default async function DashboardPage() {
    let userName = "Candidate";

    try {
        const user = await currentUser();
        if (user?.firstName) {
            userName = user.firstName;
        }
    } catch (e) {
        console.error("Clerk User Error", e);
    }

    const data = await getDashboardData();
    if ('error' in data && data.error === "Unauthorized") {
        const { redirect } = await import("next/navigation");
        redirect("/sign-in");
    }
    const supabaseError = 'error' in data && data.error !== 'Unauthorized' ? data.error : false;

    const stats = ('stats' in data && data.stats) ? data.stats : { total: 0, avgScore: 0, streak: 0 };
    const pastSessions = ('recentSessions' in data && data.recentSessions) ? data.recentSessions : [];
    const chartData = ('chartData' in data && data.chartData) ? data.chartData : [];
    const unlockedBadges = 'badges' in data ? (data.badges || []).map((b: any) => b.badge_id) : [];

    // Extract UI into distinct chunks for the Tabs
    const OverviewContent = (
        <div className="space-y-10">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                    { label: "Total Sessions", value: stats.total.toString(), icon: "📋", change: stats.total > 0 ? "Keep it up!" : "Start your first!" },
                    { label: "Avg. AI Score", value: stats.total > 0 && stats.avgScore > 0 ? `${stats.avgScore}/100` : "—", icon: "⭐", change: stats.total > 0 ? "Collaboration proficiency" : "No data yet" },
                    { label: "Day Streak", value: `${stats.streak} days`, icon: "🔥", change: stats.streak > 0 ? "You're on fire!" : "Begin today!" },
                ].map((stat) => (
                    <Card key={stat.label} className="glass rounded-2xl border-white/5 hover:border-purple-500/20 transition-all duration-300 hover:shadow-[0_0_20px_-5px_var(--tw-shadow-color)] shadow-purple-500/10">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400 font-medium tracking-wide">{stat.label}</p>
                                    <p className="text-3xl font-black text-slate-100 mt-2">{stat.value}</p>
                                    <p className="text-xs text-purple-400/80 mt-1 font-semibold">{stat.change}</p>
                                </div>
                                <div className="text-4xl filter drop-shadow-md">{stat.icon}</div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* New Session Section */}
            <div>
                <div className="flex items-center gap-3 mb-4">
                    <h2 className="text-xl font-bold text-slate-100 tracking-tight">New Interview Session</h2>
                    <Badge variant="outline" className="border-purple-500/30 text-purple-400 bg-purple-500/10 font-bold tracking-widest uppercase text-[10px]">
                        Targeted
                    </Badge>
                </div>
                <p className="text-sm text-slate-400 mb-6 max-w-2xl leading-relaxed">
                    Unlike generic bots, we tailor every question to your <span className="text-purple-400 font-semibold">exact target</span> — company culture, role expectations, and seniority level.
                </p>
                <SessionConfigForm />
            </div>

            {/* Past Sessions List */}
            <div className="mt-10">
                <h2 className="text-xl font-bold text-slate-100 mb-6 tracking-tight">My Interview History</h2>
                {!pastSessions || pastSessions.length === 0 ? (
                    <Card className="glass rounded-2xl border-white/5 shadow-lg">
                        <CardContent className="p-10 text-center flex flex-col items-center">
                            <div className="text-5xl mb-4 opacity-80 filter drop-shadow-md">📝</div>
                            <h3 className="text-lg font-bold text-slate-200 mb-2">No sessions yet</h3>
                            <p className="text-sm text-slate-400 max-w-sm text-center leading-relaxed">
                                Your completed interview sessions will appear here with detailed performance analysis and scores.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {pastSessions.map((session: any) => {
                            const metrics = session.interview_metrics?.[0] || {};
                            const trustScore = metrics.trust_score || 100;
                            return (
                                <Link key={session.id} href={`/dashboard/analytics/${session.id}`}>
                                    <Card className="glass h-full rounded-2xl border-white/5 hover:border-purple-500/40 hover:bg-white/5 transition-all duration-300 group cursor-pointer relative overflow-hidden shadow-md hover:shadow-[0_0_20px_-5px_var(--tw-shadow-color)] shadow-purple-500/20">
                                        <div className={`absolute top-0 left-0 w-1.5 h-full transition-all duration-300 group-hover:w-2 ${trustScore < 70 ? 'bg-rose-500' : trustScore < 90 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                                        <CardContent className="p-6">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="font-bold text-slate-100 truncate w-48 text-base tracking-tight" title={session.role}>
                                                        {session.role || "Software Engineer"}
                                                    </h3>
                                                    <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5 font-medium">
                                                        <Server size={12} className="text-indigo-400" /> {session.company || "Google"} • {session.seniority}
                                                    </p>
                                                </div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 px-2 py-1 rounded-md shrink-0 border border-slate-700 shadow-inner">
                                                    {formatDistanceToNow(new Date(session.created_at), { addSuffix: true })}
                                                </span>
                                            </div>

                                            <div className="flex gap-2 mt-5 pt-4 border-t border-white/5">
                                                <Badge variant="outline" className={`border-transparent font-bold ${trustScore < 90 ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                                    {trustScore}% Context Focus
                                                </Badge>
                                                {metrics.ai_collaboration_score && (
                                                    <Badge variant="outline" className="border-transparent bg-purple-500/10 text-purple-400 font-bold">
                                                        <Star size={12} className="mr-1 fill-purple-400" /> {metrics.ai_collaboration_score} AI Score
                                                    </Badge>
                                                )}
                                            </div>

                                            <div className="absolute right-5 bottom-6 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0">
                                                <ArrowRight className="text-purple-400" size={20} />
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );

    const AnalyticsContent = (
        <div className="space-y-8 animate-fade-in fade-in-up">
            <div>
                <h2 className="text-2xl font-bold text-slate-100 tracking-tight mb-2">My Analytics</h2>
                <p className="text-sm text-slate-400 max-w-2xl leading-relaxed mb-6">
                    Track your growth over time. Your AI Collaboration Score measures how well you work with the agent, while Focus/Trust score measures your behavioral context.
                </p>
            </div>
            <AnalyticsCharts chartData={chartData} />
        </div>
    );

    const AchievementsContent = (
        <div className="space-y-8 animate-fade-in fade-in-up">
            <div>
                <h2 className="text-2xl font-bold text-slate-100 tracking-tight mb-2">Achievements</h2>
                <p className="text-sm text-slate-400 max-w-2xl leading-relaxed mb-6">
                    Unlock badges by consistently passing high-bar mock interviews and demonstrating elite engineering behaviors.
                </p>
            </div>
            <BadgesDisplay unlockedBadges={unlockedBadges} />
        </div>
    );

    return (
        <div className="min-h-screen bg-background noise-overlay relative">
            <Navbar />

            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-purple-600/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[100px]" />
            </div>

            <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
                {/* Greeting */}
                <div className="mb-10 animate-fade-in fade-in-down">
                    <h1 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight">
                        Welcome back,{" "}
                        <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent filter drop-shadow-sm">
                            {userName}
                        </span>
                        ! 👋
                    </h1>
                    <p className="text-slate-400 mt-3 text-lg max-w-2xl leading-relaxed">
                        Track your progress, view analytics, and start your next mock interview.
                    </p>
                </div>

                {supabaseError && (
                    <div className="mb-10 animate-fade-in p-5 border border-rose-500/50 bg-rose-500/10 rounded-2xl shadow-lg">
                        <h3 className="text-rose-400 font-bold flex items-center gap-2 text-lg">
                            <span>⚠️</span> Missing Clerk JWT Template
                        </h3>
                        <p className="text-rose-200/80 text-sm mt-2 leading-relaxed max-w-3xl">
                            To load your past interviews, you must create a JWT Template named <strong>\`supabase\`</strong> in your Clerk Dashboard.
                            <br />
                            Go to <strong>Clerk Dashboard &rarr; JWT Templates &rarr; New Template &rarr; Supabase</strong> and click Save.
                        </p>
                    </div>
                )}

                {/* Dashboard Core Layout */}
                <div className="animate-fade-in animation-delay-200">
                    <DashboardTabs
                        overviewContent={OverviewContent}
                        analyticsContent={AnalyticsContent}
                        achievementsContent={AchievementsContent}
                    />
                </div>
            </main>
        </div>
    );
}

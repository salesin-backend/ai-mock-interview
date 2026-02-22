import { currentUser } from "@clerk/nextjs/server";
import { Navbar } from "@/components/navbar";
import { SessionConfigForm } from "@/components/session-config-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default async function DashboardPage() {
    let userName = "Candidate";
    try {
        const user = await currentUser();
        if (user?.firstName) {
            userName = user.firstName;
        }
    } catch {
        // Clerk not configured — use fallback
    }

    return (
        <div className="min-h-screen bg-background noise-overlay relative">
            <Navbar />

            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-500/5 rounded-full blur-3xl" />
            </div>

            <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
                {/* Greeting */}
                <div className="mb-10 animate-fade-in">
                    <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
                        Welcome back,{" "}
                        <span className="bg-gradient-to-r from-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                            {userName}
                        </span>
                        ! 👋
                    </h1>
                    <p className="text-muted-foreground mt-2 text-lg">
                        Configure your next mock interview session below.
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 animate-fade-in animation-delay-200">
                    {[
                        {
                            label: "Total Sessions",
                            value: "0",
                            icon: "📋",
                            change: "Start your first!",
                        },
                        {
                            label: "Avg. Score",
                            value: "—",
                            icon: "⭐",
                            change: "No data yet",
                        },
                        {
                            label: "Streak",
                            value: "0 days",
                            icon: "🔥",
                            change: "Begin today!",
                        },
                    ].map((stat) => (
                        <Card
                            key={stat.label}
                            className="glass rounded-2xl border-white/5 hover:border-purple-500/10 transition-colors duration-300"
                        >
                            <CardContent className="p-5">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                        <p className="text-2xl font-bold text-foreground mt-1">
                                            {stat.value}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {stat.change}
                                        </p>
                                    </div>
                                    <div className="text-3xl">{stat.icon}</div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* New Session Section */}
                <div className="mb-6 animate-fade-in animation-delay-400">
                    <div className="flex items-center gap-3 mb-4">
                        <h2 className="text-xl font-semibold text-foreground">
                            New Interview Session
                        </h2>
                        <Badge
                            variant="outline"
                            className="border-purple-500/30 text-purple-400 bg-purple-500/10"
                        >
                            Market Gap Fix
                        </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">
                        Unlike generic bots, we tailor every question to your{" "}
                        <span className="text-purple-400 font-medium">exact target</span> —
                        company culture, role expectations, and seniority level.
                    </p>
                </div>

                {/* Session Config Form */}
                <div className="animate-fade-in animation-delay-600">
                    <SessionConfigForm />
                </div>

                {/* Past Sessions Placeholder */}
                <div className="mt-16 animate-fade-in animation-delay-800">
                    <h2 className="text-xl font-semibold text-foreground mb-4">
                        Past Sessions
                    </h2>
                    <Card className="glass rounded-2xl border-white/5">
                        <CardContent className="p-10 text-center">
                            <div className="text-5xl mb-4">📝</div>
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                                No sessions yet
                            </h3>
                            <p className="text-sm text-muted-foreground max-w-md mx-auto">
                                Your completed interview sessions will appear here with detailed
                                performance analysis, scores, and improvement suggestions.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}

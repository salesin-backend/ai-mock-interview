"use server";

import { auth } from "@clerk/nextjs/server";
import { createClerkSupabaseClient } from "@/lib/supabase/client";

export async function getDashboardData() {
    const { userId, getToken } = await auth();
    if (!userId) {
        return { error: "Unauthorized" };
    }

    let token;
    try {
        token = await getToken({ template: "supabase" });
    } catch (e) {
        return { error: "Missing Clerk Supabase JWT Template" };
    }

    if (!token) {
        return { error: "Missing Clerk Supabase JWT Template" };
    }

    const supabase = createClerkSupabaseClient(token);

    // 1. Fetch sessions & metrics
    const { data: sessions, error: sessionsError } = await supabase
        .from('interview_sessions')
        .select(`
            id, 
            role, 
            company, 
            seniority, 
            created_at,
            interview_metrics (trust_score, ai_collaboration_score)
        `)
        .order('created_at', { ascending: false });

    if (sessionsError && sessionsError.code !== 'PGRST116') {
        console.error("Sessions fetch error:", sessionsError.message, sessionsError.details, sessionsError.hint, sessionsError.code);
    }

    // 2. Fetch achievements
    const { data: achievementsData, error: achievementsError } = await supabase
        .from('user_achievements')
        .select('badge_id, unlocked_at')
        .eq('user_id', userId);

    if (achievementsError && achievementsError.code !== 'PGRST116') {
        console.error("Achievements fetch error:", achievementsError.message, achievementsError.details, achievementsError.hint, achievementsError.code);
    }

    // 3. Process Data strictly on the server
    const totalSessions = sessions ? sessions.length : 0;
    let avgScore = 0;
    let streak = 0;
    const chartData: any[] = [];

    if (sessions && sessions.length > 0) {
        // Streak calculation
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        let currentStreak = 0;
        let checkDate = new Date(today);

        const activeDates = new Set(sessions.map(s => {
            const d = new Date(s.created_at);
            d.setHours(0, 0, 0, 0);
            return d.getTime();
        }));

        while (activeDates.has(checkDate.getTime())) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }

        if (currentStreak === 0) {
            checkDate = new Date(today);
            checkDate.setDate(checkDate.getDate() - 1);
            while (activeDates.has(checkDate.getTime())) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
            }
        }
        streak = currentStreak;

        // Average AI score calculation
        const validScores = sessions
            .map((s: any) => s.interview_metrics?.[0]?.ai_collaboration_score)
            .filter((score): score is number => typeof score === 'number');

        if (validScores.length > 0) {
            avgScore = Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length);
        }

        // Prepare Recharts Data
        const reversedSessions = [...sessions].reverse();
        reversedSessions.forEach(s => {
            if (s.interview_metrics?.[0]) {
                const dateRaw = new Date(s.created_at);
                chartData.push({
                    name: `${dateRaw.getDate()}/${dateRaw.getMonth() + 1}`,
                    trustScore: s.interview_metrics[0].trust_score || 0,
                    aiScore: s.interview_metrics[0].ai_collaboration_score || 0
                });
            }
        });
    }

    return {
        stats: { total: totalSessions, avgScore, streak },
        badges: achievementsData || [],
        chartData,
        recentSessions: sessions || []
    };
}

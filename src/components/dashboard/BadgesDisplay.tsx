import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Lock, Shield, Star, Trophy } from "lucide-react";

interface BadgesDisplayProps {
    unlockedBadges: string[]; // array of badge_ids
}

const BADGES_CONFIG = [
    { id: "first_blood", title: "First Blood", desc: "Completed your first mock interview.", icon: Trophy, color: "text-amber-400", bg: "bg-amber-500/10" },
    { id: "top_tier_communicator", title: "Top Tier Communicator", desc: "Achieved an AI Collaboration Score > 90.", icon: Star, color: "text-purple-400", bg: "bg-purple-500/10" },
    { id: "trusted_engineer", title: "Trusted Engineer", desc: "Completed an interview with 100% Focus/Trust Score.", icon: Shield, color: "text-blue-400", bg: "bg-blue-500/10" },
];

export function BadgesDisplay({ unlockedBadges }: BadgesDisplayProps) {
    const parseUnlocked = Array.isArray(unlockedBadges) ? unlockedBadges : [];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {BADGES_CONFIG.map((badge) => {
                const isUnlocked = parseUnlocked.includes(badge.id);
                const Icon = badge.icon;

                return (
                    <Card key={badge.id} className={`glass rounded-2xl relative overflow-hidden transition-all duration-500 ${isUnlocked ? 'border-white/10 hover:border-white/20 hover:scale-[1.02] hover:shadow-[0_0_30px_-5px_var(--tw-shadow-color)] shadow-purple-500/20' : 'border-white/5 opacity-60 grayscale hover:grayscale-0'}`}>
                        <CardContent className="p-8 flex flex-col items-center text-center h-full justify-center">
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-inner ${isUnlocked ? badge.bg : 'bg-slate-800'}`}>
                                {isUnlocked ? <Icon className={`w-10 h-10 ${badge.color}`} /> : <Lock className="w-10 h-10 text-slate-500" />}
                            </div>
                            <h3 className="text-xl font-bold text-foreground mb-3">{badge.title}</h3>
                            <p className="text-sm text-slate-400 leading-relaxed max-w-[200px] mx-auto">{badge.desc}</p>

                            {isUnlocked && (
                                <div className="absolute top-4 right-4 animate-bounce">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}

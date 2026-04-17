"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Check, ShieldCheck, Zap } from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function PricingPage() {
    const { isLoaded, userId } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // We rely on Paddle JS dropping in global scope or importing a hook, but for now we simulate the interaction.
    const handleCheckout = (packId: string) => {
        if (!isLoaded) return;
        if (!userId) {
            router.push("/sign-up");
            return;
        }

        setLoading(true);

        // In a real integration, paddle.Checkout.open({ items: [...] }) is called here.
        alert(`Paddle Checkout initializing for ${packId}... \n(Integration requires a registered Paddle Vendor ID)`);

        setTimeout(() => setLoading(false), 2000);
    };

    return (
        <div className="min-h-screen bg-background noise-overlay relative flex flex-col">
            <Navbar />

            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[200px] left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-purple-600/10 rounded-full blur-[150px]" />
            </div>

            <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 sm:px-6 py-24 select-none">

                <div className="text-center mb-16 animate-fade-in fade-in-down">
                    <Badge text="PAY AS YOU GO" />
                    <h1 className="text-5xl md:text-6xl font-black text-slate-100 mt-6 tracking-tight drop-shadow-sm">
                        Master your narrative.<br className="hidden md:block" /> No subscriptions.
                    </h1>
                    <p className="text-lg text-slate-400 mt-6 max-w-2xl mx-auto leading-relaxed">
                        Purchase interview credits only when you need them. Unused credits never expire. Get brutal, honest feedback mapped perfectly to your target company.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl w-full animate-fade-in fade-in-up animation-delay-200">

                    {/* Starter Pack */}
                    <PricingCard
                        title="Warmup Pack"
                        price="$9"
                        credits={10}
                        features={["Targeted Technical Rounds", "System Design Whiteboard", "Detailed Performance Analytics", "Credits never expire"]}
                        onSelect={() => handleCheckout("pri_starter")}
                        loading={loading}
                    />

                    {/* Pro Pack - Recommended */}
                    <PricingCard
                        title="Interview Season"
                        price="$29"
                        credits={40}
                        features={["Everything in Warmup", "Top Tier Body Language Analysis", "Stress-Test Panel Modes", "Priority LLM Generation"]}
                        isPopular={true}
                        onSelect={() => handleCheckout("pri_pro")}
                        loading={loading}
                    />

                    {/* Elite Pack */}
                    <PricingCard
                        title="Elite Prep"
                        price="$59"
                        credits={100}
                        features={["Everything in Season", "Resume Parsing Engine", "Unlimited WebRTC Bandwidth", "Refund if you fail (T&Cs apply)"]}
                        onSelect={() => handleCheckout("pri_elite")}
                        loading={loading}
                    />

                </div>

                {/* Trust markers */}
                <div className="mt-20 flex flex-col items-center gap-4 text-slate-500 animate-fade-in animation-delay-400">
                    <div className="flex gap-6 items-center flex-wrap justify-center">
                        <span className="flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-500/70" /> Secured by Paddle</span>
                        <span className="flex items-center gap-2"><Zap size={18} className="text-amber-500/70" /> Instant Access</span>
                    </div>
                </div>

            </main>
        </div>
    );
}

function PricingCard({ title, price, credits, features, isPopular, onSelect, loading }: any) {
    return (
        <div className={`relative glass rounded-3xl p-8 border ${isPopular ? 'border-purple-500/50 shadow-[0_0_40px_-10px_rgba(168,85,247,0.3)] scale-105 z-10' : 'border-white/5 shadow-lg'} flex flex-col overflow-hidden transition-all hover:border-white/20`} >

            {isPopular && (
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-500" />
            )}
            {isPopular && (
                <div className="absolute top-4 right-4 bg-purple-500/20 text-purple-400 text-xs font-bold px-3 py-1 rounded-full border border-purple-500/30">
                    MOST POPULAR
                </div>
            )}

            <h3 className="text-2xl font-bold text-slate-100">{title}</h3>
            <div className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-black text-white">{price}</span>
                <span className="text-slate-400 font-medium">USD</span>
            </div>

            <div className="mt-2 text-purple-400 font-bold tracking-wide">
                {credits} Interview Credits
            </div>

            <div className="w-full h-px bg-white/5 my-8" />

            <ul className="space-y-4 flex-grow">
                {features.map((feature: string, i: number) => (
                    <li key={i} className="flex items-start gap-3">
                        <Check className="text-emerald-400 shrink-0 mt-0.5" size={18} />
                        <span className="text-slate-300 text-sm leading-relaxed">{feature}</span>
                    </li>
                ))}
            </ul>

            <button
                onClick={onSelect}
                disabled={loading}
                className={`mt-10 w-full rounded-xl py-4 font-bold transition-all duration-300 hover:scale-[1.02] shadow-xl ${isPopular
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-500/25'
                        : 'bg-white/10 hover:bg-white/20 text-slate-100 backdrop-blur-md'
                    }`}
            >
                {loading ? "Processing..." : "Select Package"}
            </button>
        </div>
    );
}

function Badge({ text }: { text: string }) {
    return (
        <div className="inline-flex items-center gap-1.5 bg-slate-800/80 border border-slate-700/50 text-slate-300 text-xs font-bold px-4 py-2 rounded-full uppercase tracking-wider shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {text}
        </div>
    )
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface SessionConfig {
    targetCompany: string;
    targetRole: string;
    seniorityLevel: string;
    interviewType: string;
    jobDescription: string;
    resumeFile: File | null;
}

const COMPANY_OPTIONS = [
    { value: "faang", label: "FAANG", desc: "Google, Meta, Amazon, Apple, Netflix" },
    { value: "startup", label: "Startup", desc: "Early-stage, fast-paced environment" },
    { value: "enterprise", label: "Enterprise", desc: "Large-scale corporate tech" },
    { value: "unicorn", label: "Unicorn", desc: "High-growth pre-IPO companies" },
    { value: "consultancy", label: "Consultancy", desc: "Tech consulting firms" },
];

const ROLE_OPTIONS = [
    { value: "backend", label: "Backend", icon: "⚙️" },
    { value: "frontend", label: "Frontend", icon: "🎨" },
    { value: "fullstack", label: "Full-Stack", icon: "🔗" },
    { value: "devops", label: "DevOps / SRE", icon: "☁️" },
    { value: "data-ml", label: "Data / ML", icon: "📊" },
];

const SENIORITY_OPTIONS = [
    { value: "junior", label: "Junior", color: "bg-green-500/20 text-green-400 border-green-500/30" },
    { value: "mid", label: "Mid-Level", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
    { value: "senior", label: "Senior", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
    { value: "staff", label: "Staff", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
    { value: "principal", label: "Principal", color: "bg-rose-500/20 text-rose-400 border-rose-500/30" },
];

const INTERVIEW_TYPE_OPTIONS = [
    {
        value: "technical",
        label: "Vibe-Coding IDE",
        desc: "DSA, live coding, and AI fluency assessment in a real IDE",
        icon: "💻",
    },
    {
        value: "system-design",
        label: "System Design",
        desc: "Architecture, CAP theorem, and scaling strategies on a whiteboard",
        icon: "📐",
    },
];

export function SessionConfigForm() {
    const [config, setConfig] = useState<SessionConfig>({
        targetCompany: "",
        targetRole: "",
        seniorityLevel: "",
        interviewType: "",
        jobDescription: "",
        resumeFile: null,
    });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [createdSessionId, setCreatedSessionId] = useState<string | null>(null);

    const isValid =
        config.targetCompany &&
        config.targetRole &&
        config.seniorityLevel &&
        config.interviewType &&
        config.jobDescription &&
        config.resumeFile;

    const router = useRouter();

    const handleSubmit = async () => {
        if (!isValid) return;
        setIsLoading(true);

        try {
            // Parse resume
            const formData = new FormData();
            formData.append("resume", config.resumeFile as Blob);
            const res = await fetch("/api/parse-resume", { method: "POST", body: formData });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.details || errData.error || "Failed to parse resume");
            }
            const data = await res.json();
            const rawResumeText = data.text || "";

            // Create Supabase Session through API
            const sessionRes = await fetch("/api/sessions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    targetCompany: config.targetCompany,
                    targetRole: config.targetRole,
                    seniorityLevel: config.seniorityLevel,
                    interviewType: config.interviewType,
                    jobDescription: config.jobDescription,
                    resumeText: rawResumeText
                })
            });

            if (sessionRes.status === 402 || sessionRes.status === 429) {
                const data = await sessionRes.json();
                alert(`⚠️ ${data.message || data.error || "Please purchase more credits to continue."}`);
                router.push("/pricing");
                setIsLoading(false);
                return;
            }

            if (!sessionRes.ok) throw new Error("Failed to create session document in Supabase");
            const sessionData = await sessionRes.json();
            setCreatedSessionId(sessionData.sessionId);

            // Clean up old session storage fallbacks inside form (since we are moving to DB)
            sessionStorage.removeItem("ai_interview_resume");
            sessionStorage.removeItem("ai_interview_jd");

        } catch (e: any) {
            console.error("Session configuration error:", e);
        }

        setIsSubmitted(true);
        setIsLoading(false);
    };

    const handleBeginInterview = () => {
        const roomId = createdSessionId || "demo-room";
        if (config.interviewType === "system-design") {
            router.push(`/system-design/${roomId}`);
        } else {
            // Default: Vibe-Coding IDE (technical)
            router.push(`/interview/${roomId}`);
        }
    };

    const handleReset = () => {
        setConfig({
            targetCompany: "",
            targetRole: "",
            seniorityLevel: "",
            interviewType: "",
            jobDescription: "",
            resumeFile: null,
        });
        setIsSubmitted(false);
    };

    const filledCount = Object.values(config).filter(Boolean).length;

    const handleFillDemoData = (e: React.MouseEvent) => {
        e.preventDefault();
        const demoText = "John Doe\nSenior Backend Engineer\n\nEXPERIENCE\nSoftware Engineer at Acme Corp (2020 - Present)\n- Engineered a high-throughput microservice in Node.js for 'Project Xylophone'.\n- Successfully reduced database query latency by 40% using Redis caching.\n- Expert in handling memory leaks under high concurrency scenarios.\n- Integrated an experimental quantum-resistant hashing algorithm.";
        const blob = new Blob([demoText], { type: "text/plain" });
        const dummyFile = new File([blob], "dummy_resume.txt", { type: "text/plain" });
        setConfig({
            targetCompany: "faang",
            targetRole: "backend",
            seniorityLevel: "senior",
            interviewType: "panel",
            jobDescription: "We are looking for a highly scalable backend engineer to build our new messaging platform using Node.js and Redis. High concurrency and memory management are critical.",
            resumeFile: dummyFile
        });
    };

    if (isSubmitted) {
        return (
            <Card className="glass-strong rounded-2xl border-purple-500/20 glow-primary animate-fade-in">
                <CardContent className="p-8 text-center">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center border border-green-500/30">
                        <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-2">Session Configured!</h3>
                    <p className="text-muted-foreground mb-6">
                        Your{" "}
                        <span className="text-purple-400 font-medium">
                            {INTERVIEW_TYPE_OPTIONS.find((o) => o.value === config.interviewType)?.label}
                        </span>{" "}
                        interview for a{" "}
                        <span className="text-purple-400 font-medium">
                            {SENIORITY_OPTIONS.find((o) => o.value === config.seniorityLevel)?.label}
                        </span>{" "}
                        <span className="text-purple-400 font-medium">
                            {ROLE_OPTIONS.find((o) => o.value === config.targetRole)?.label}
                        </span>{" "}
                        role at a{" "}
                        <span className="text-purple-400 font-medium">
                            {COMPANY_OPTIONS.find((o) => o.value === config.targetCompany)?.label}
                        </span>{" "}
                        company is ready.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <Button
                            className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300 px-6"
                            onClick={handleBeginInterview}
                        >
                            🚀 Begin Interview
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleReset}
                            className="border-white/10 hover:border-white/20 hover:bg-white/5"
                        >
                            Reconfigure
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="glass-strong rounded-2xl border-purple-500/10 hover:border-purple-500/20 transition-colors duration-500 overflow-hidden">
            {/* Progress bar */}
            <div className="h-1 bg-white/5">
                <div
                    className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 transition-all duration-500 ease-out"
                    style={{ width: `${(filledCount / 6) * 100}%` }}
                />
            </div>

            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                            <span className="text-2xl">⚡</span>
                            Configure Your Interview Session
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            Customize your mock interview to match your target position
                        </p>
                    </div>
                    <div className="flex gap-2 items-center">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleFillDemoData}
                            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/20"
                        >
                            🚀 Quick Demo
                        </Button>
                        <Badge
                            variant="outline"
                            className={`transition-all duration-300 ${filledCount === 6
                                ? "border-green-500/40 text-green-400 bg-green-500/10"
                                : "border-white/10 text-muted-foreground"
                                }`}
                        >
                            {filledCount}/6 fields
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <Separator className="bg-white/5" />

            <CardContent className="p-6 space-y-6">
                {/* Target Company */}
                <div className="space-y-2 animate-fade-in">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                        🏢 Target Company Type
                    </Label>
                    <Select
                        value={config.targetCompany}
                        onValueChange={(value) =>
                            setConfig({ ...config, targetCompany: value })
                        }
                    >
                        <SelectTrigger
                            className="h-12 bg-white/[0.03] border-white/10 hover:border-purple-500/30 focus:border-purple-500/50 transition-colors rounded-xl"
                            id="target-company"
                        >
                            <SelectValue placeholder="Select company type..." />
                        </SelectTrigger>
                        <SelectContent className="glass-strong border-white/10 rounded-xl">
                            {COMPANY_OPTIONS.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                    className="rounded-lg focus:bg-purple-500/10 cursor-pointer"
                                >
                                    <div>
                                        <div className="font-medium">{option.label}</div>
                                        <div className="text-xs text-muted-foreground">
                                            {option.desc}
                                        </div>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Target Role */}
                <div className="space-y-2 animate-fade-in animation-delay-200">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                        👨‍💻 Target Role
                    </Label>
                    <Select
                        value={config.targetRole}
                        onValueChange={(value) =>
                            setConfig({ ...config, targetRole: value })
                        }
                    >
                        <SelectTrigger
                            className="h-12 bg-white/[0.03] border-white/10 hover:border-purple-500/30 focus:border-purple-500/50 transition-colors rounded-xl"
                            id="target-role"
                        >
                            <SelectValue placeholder="Select target role..." />
                        </SelectTrigger>
                        <SelectContent className="glass-strong border-white/10 rounded-xl">
                            {ROLE_OPTIONS.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={option.value}
                                    className="rounded-lg focus:bg-purple-500/10 cursor-pointer"
                                >
                                    <div className="flex items-center gap-2">
                                        <span>{option.icon}</span>
                                        <span className="font-medium">{option.label}</span>
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Target Job Description */}
                <div className="space-y-2 animate-fade-in animation-delay-300">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                        📄 Target Job Description
                    </Label>
                    <textarea
                        value={config.jobDescription}
                        onChange={(e) => setConfig({ ...config, jobDescription: e.target.value })}
                        placeholder="Paste the job description here (e.g., 'We are looking for a backend engineer with Node.js experience...')"
                        className="w-full h-24 bg-white/[0.03] border border-white/10 hover:border-purple-500/30 focus:border-purple-500/50 transition-colors rounded-xl p-3 text-sm text-foreground focus:outline-none resize-none"
                    />
                </div>

                {/* Resume Upload */}
                <div className="space-y-2 animate-fade-in animation-delay-400">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                        📎 Upload Resume (PDF/TXT)
                    </Label>
                    <input
                        type="file"
                        accept=".pdf,.txt"
                        onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                                setConfig({ ...config, resumeFile: e.target.files[0] });
                            }
                        }}
                        className="w-full bg-white/[0.03] border border-white/10 hover:border-purple-500/30 focus:border-purple-500/50 transition-colors rounded-xl px-3 py-2 text-sm text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-500/10 file:text-purple-400 hover:file:bg-purple-500/20"
                    />
                </div>

                {/* Seniority Level - Visual Selector */}
                <div className="space-y-3 animate-fade-in animation-delay-400">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                        📈 Seniority Level
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {SENIORITY_OPTIONS.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() =>
                                    setConfig({ ...config, seniorityLevel: option.value })
                                }
                                className={`px-3 py-2.5 rounded-xl text-sm font-medium border transition-all duration-300 cursor-pointer ${config.seniorityLevel === option.value
                                    ? `${option.color} scale-[1.02] shadow-lg`
                                    : "border-white/10 text-muted-foreground hover:border-white/20 hover:bg-white/5"
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Interview Type - Card Selector */}
                <div className="space-y-3 animate-fade-in animation-delay-600">
                    <Label className="text-sm font-medium text-foreground flex items-center gap-2">
                        🎙️ Interview Type
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {INTERVIEW_TYPE_OPTIONS.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() =>
                                    setConfig({ ...config, interviewType: option.value })
                                }
                                className={`p-4 rounded-xl text-left border transition-all duration-300 cursor-pointer group ${config.interviewType === option.value
                                    ? "border-purple-500/40 bg-purple-500/10 shadow-lg shadow-purple-500/10"
                                    : "border-white/10 hover:border-white/20 hover:bg-white/5"
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                                        {option.icon}
                                    </span>
                                    <div>
                                        <div className="font-semibold text-foreground">
                                            {option.label}
                                        </div>
                                        <div className="text-xs text-muted-foreground mt-0.5">
                                            {option.desc}
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <Separator className="bg-white/5" />

                {/* Submit */}
                <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">
                        {isValid
                            ? "✅ All fields configured — ready to launch!"
                            : `⚠️ Please fill ${6 - filledCount} more field${6 - filledCount > 1 ? "s" : ""}`}
                    </p>
                    <Button
                        onClick={handleSubmit}
                        disabled={!isValid || isLoading}
                        className={`px-6 rounded-xl font-semibold transition-all duration-300 ${isValid
                            ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02]"
                            : "bg-white/5 text-muted-foreground cursor-not-allowed"
                            }`}
                    >
                        {isLoading ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Preparing...
                            </span>
                        ) : (
                            "🚀 Start Interview"
                        )}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

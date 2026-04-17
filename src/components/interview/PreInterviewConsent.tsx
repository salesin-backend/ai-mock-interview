"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Video, MonitorPlay, Focus, CheckCircle2 } from "lucide-react";

interface PreInterviewConsentProps {
    onAccept: () => void;
}

export default function PreInterviewConsent({ onAccept }: PreInterviewConsentProps) {
    const [accepted, setAccepted] = useState({
        camera: false,
        screen: false,
        biometrics: false
    });

    const isAllAccepted = accepted.camera && accepted.screen && accepted.biometrics;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <Card className="w-full max-w-lg bg-[#111] border-white/10 text-white shadow-2xl">
                <CardHeader className="text-center pb-4">
                    <div className="mx-auto w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4">
                        <ShieldAlert className="w-6 h-6 text-indigo-400" />
                    </div>
                    <CardTitle className="text-2xl">KVKK & GDPR Consent</CardTitle>
                    <CardDescription className="text-gray-400">
                        This is a proctored, enterprise-grade AI interview. To proceed, we require your explicit consent for monitoring features to ensure candidate integrity.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">

                    <div
                        className={`flex items-start gap-3 p-3 rounded-lg border ${accepted.camera ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-white/5 border-white/10'} cursor-pointer transition-colors`}
                        onClick={() => setAccepted(prev => ({ ...prev, camera: !prev.camera }))}
                    >
                        <div className="mt-1">
                            {accepted.camera ? <CheckCircle2 className="w-5 h-5 text-indigo-400" /> : <Video className="w-5 h-5 text-gray-500" />}
                        </div>
                        <div>
                            <p className="text-sm font-medium">Camera & Microphone Access</p>
                            <p className="text-xs text-gray-400">Required for live interaction and biometric alignment checking.</p>
                        </div>
                    </div>

                    <div
                        className={`flex items-start gap-3 p-3 rounded-lg border ${accepted.screen ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-white/5 border-white/10'} cursor-pointer transition-colors`}
                        onClick={() => setAccepted(prev => ({ ...prev, screen: !prev.screen }))}
                    >
                        <div className="mt-1">
                            {accepted.screen ? <CheckCircle2 className="w-5 h-5 text-indigo-400" /> : <MonitorPlay className="w-5 h-5 text-gray-500" />}
                        </div>
                        <div>
                            <p className="text-sm font-medium">Full-Screen & Tab Monitoring</p>
                            <p className="text-xs text-gray-400">This interview enforces full-screen. Switching tabs or minimizing the window will be logged and affect your Trust Score.</p>
                        </div>
                    </div>

                    <div
                        className={`flex items-start gap-3 p-3 rounded-lg border ${accepted.biometrics ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-white/5 border-white/10'} cursor-pointer transition-colors`}
                        onClick={() => setAccepted(prev => ({ ...prev, biometrics: !prev.biometrics }))}
                    >
                        <div className="mt-1">
                            {accepted.biometrics ? <CheckCircle2 className="w-5 h-5 text-indigo-400" /> : <Focus className="w-5 h-5 text-gray-500" />}
                        </div>
                        <div>
                            <p className="text-sm font-medium">Biometric Processing (Deepfake Prevention & Body Language)</p>
                            <p className="text-xs text-gray-400">Biometric processing (eye tracking and posture) happens 100% locally in your browser. No video data is ever recorded or sent to our servers. Used for anti-cheat and soft-skills scoring.</p>
                        </div>
                    </div>

                </CardContent>
                <CardFooter>
                    <Button
                        onClick={onAccept}
                        disabled={!isAllAccepted}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-white/10 disabled:text-gray-500 transition-colors"
                    >
                        I Consent & Start Interview
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

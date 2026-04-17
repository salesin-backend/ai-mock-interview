import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';

interface LiveVideoCallProps {
    localStream: MediaStream | null;
    remoteStream: MediaStream | null;
    onLivenessWarning?: () => void;
}

export default function LiveVideoCall({ localStream, remoteStream, onLivenessWarning }: LiveVideoCallProps) {
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);

    useEffect(() => {
        if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream]);

    useEffect(() => {
        if (remoteVideoRef.current && remoteStream) {
            remoteVideoRef.current.srcObject = remoteStream;
        }
    }, [remoteStream]);

    // --- Liveness & Audio-Video Sync Heuristic (Deepfake Prevention) ---
    useEffect(() => {
        if (!localStream || !onLivenessWarning) return;

        let audioCtx: AudioContext;
        let analyser: AnalyserNode;
        let animationFrameId: number;
        let previousImgData: Uint8ClampedArray | null = null;

        const canvas = document.createElement('canvas');
        canvas.width = 64; // Downsample for performance
        canvas.height = 64;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        let highAudioLowMotionFrames = 0;

        try {
            audioCtx = new window.AudioContext();
            const source = audioCtx.createMediaStreamSource(localStream);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            const checkLiveness = () => {
                // 1. Check Audio Volume
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
                const avgVolume = sum / dataArray.length;

                const isSpeaking = avgVolume > 30; // Arbitrary vocal threshold

                // 2. Check Video Motion
                if (localVideoRef.current && localVideoRef.current.readyState === localVideoRef.current.HAVE_ENOUGH_DATA) {
                    ctx.drawImage(localVideoRef.current, 0, 0, canvas.width, canvas.height);
                    const currentImgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

                    let motionScore = 0;
                    if (previousImgData) {
                        for (let i = 0; i < currentImgData.length; i += 4) {
                            // Sum absolute pixel differences (grayscale approximation)
                            const rDiff = Math.abs(currentImgData[i] - previousImgData[i]);
                            const gDiff = Math.abs(currentImgData[i + 1] - previousImgData[i + 1]);
                            const bDiff = Math.abs(currentImgData[i + 2] - previousImgData[i + 2]);
                            motionScore += (rDiff + gDiff + bDiff);
                        }
                        motionScore = motionScore / (canvas.width * canvas.height * 3); // Normalize
                    }
                    previousImgData = currentImgData;

                    // 3. The Heuristic: High Audio but NO Motion (Static Image Deepfake / Proxy mic)
                    if (isSpeaking && motionScore < 2.0) {
                        highAudioLowMotionFrames++;
                        if (highAudioLowMotionFrames > 90) { // ~3 seconds at 30fps
                            console.warn("[SECURITY] Liveness Heuristic Triggered: High Audio, No Video Motion.");
                            onLivenessWarning();
                            highAudioLowMotionFrames = 0; // Reset after trigger
                        }
                    } else if (!isSpeaking) {
                        // Decay the anomaly counter if they stop speaking
                        highAudioLowMotionFrames = Math.max(0, highAudioLowMotionFrames - 1);
                    }
                }

                animationFrameId = requestAnimationFrame(checkLiveness);
            };

            checkLiveness();

        } catch (err) {
            console.error("Liveness checker failed to start:", err);
        }

        return () => {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            if (audioCtx) audioCtx.close();
        };
    }, [localStream, onLivenessWarning]);
    // -------------------------------------------------------------------

    const toggleMute = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsMuted(!isMuted);
        }
    };

    const toggleVideo = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = !track.enabled;
            });
            setIsVideoOff(!isVideoOff);
        }
    };

    return (
        <div className="flex flex-col gap-4 w-full h-full p-4 bg-slate-950 rounded-xl border border-slate-800">
            {/* Remote Video (Main) */}
            <div className="relative flex-1 bg-black rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
                {remoteStream ? (
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="text-slate-500 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-2 animate-pulse">
                            <VideoOff size={24} className="text-slate-600" />
                        </div>
                        <p className="text-sm">Waiting for peer...</p>
                    </div>
                )}
                <div className="absolute bottom-3 left-3 bg-black/50 px-2 py-1 rounded text-xs text-white backdrop-blur-sm">
                    Interviewer / Candidate
                </div>
            </div>

            {/* Local Video (PiP style) */}
            <div className="relative h-48 bg-black rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center shrink-0">
                {localStream ? (
                    <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover transform scale-x-[-1]" // mirror local video
                    />
                ) : (
                    <div className="text-slate-500 text-sm">Camera Off</div>
                )}

                {/* Controls */}
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-full backdrop-blur-sm border border-slate-700/50">
                    <button
                        onClick={toggleMute}
                        className={`p-2 rounded-full transition-colors ${isMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'}`}
                    >
                        {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
                    </button>
                    <button
                        onClick={toggleVideo}
                        className={`p-2 rounded-full transition-colors ${isVideoOff ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'}`}
                    >
                        {isVideoOff ? <VideoOff size={16} /> : <Video size={16} />}
                    </button>
                </div>
            </div>
        </div>
    );
}

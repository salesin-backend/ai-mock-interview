import { useState, useEffect, useRef, useCallback } from "react";

export interface VoiceInteractionHook {
    isVoiceMode: boolean;
    isListening: boolean;
    transcript: string;
    toggleVoiceMode: () => void;
    visualizerRef: React.RefObject<HTMLCanvasElement | null>;
    startRecording: () => void;
    stopRecording: () => void;
    playTTS: (text: string) => void;
    isSpeaking: boolean;
}

export const useVoiceInteraction = (onAudioReady: (audioBase64: string, finalTranscript: string) => void): VoiceInteractionHook => {
    const [isVoiceMode, setIsVoiceMode] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState("");

    const isVoiceModeRef = useRef(false);

    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const transcriptRef = useRef("");
    const onAudioReadyRef = useRef(onAudioReady);

    useEffect(() => {
        onAudioReadyRef.current = onAudioReady;
    }, [onAudioReady]);

    // VAD (Voice Activity Detection) parameters
    const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const isRecordingRef = useRef(false);
    const SILENCE_THRESHOLD = 5; // Low threshold for demo
    const SILENCE_DURATION_MS = 1500; // 1.5 seconds of silence stops recording

    const visualizerRef = useRef<HTMLCanvasElement>(null);
    const animationFrameRef = useRef<number | null>(null);

    // Speech Recognition (for subtitles)
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition();
                recognitionRef.current.continuous = true;
                recognitionRef.current.interimResults = true;

                recognitionRef.current.onresult = (event: any) => {
                    let currentTranscript = "";
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        currentTranscript += event.results[i][0].transcript;
                    }
                    setTranscript(currentTranscript);
                    transcriptRef.current = currentTranscript;
                };
            }
        }
    }, []);

    const startRecording = useCallback(() => {
        if (!mediaRecorderRef.current || isRecordingRef.current) return;
        audioChunksRef.current = [];
        mediaRecorderRef.current.start();
        isRecordingRef.current = true;
        setIsListening(true);
        setTranscript("");
        transcriptRef.current = "";
        recognitionRef.current?.start();

        // Barge-in logic: If AI is speaking, interrupt it
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    }, []);

    const stopRecording = useCallback(() => {
        if (!mediaRecorderRef.current || !isRecordingRef.current) return;
        mediaRecorderRef.current.stop(); // will trigger ondataavailable and onstop
        isRecordingRef.current = false;
        setIsListening(false);
        recognitionRef.current?.stop();
    }, []);

    const toggleVoiceMode = async () => {
        if (isVoiceMode) {
            // Disable Voice Mode
            setIsVoiceMode(false);
            isVoiceModeRef.current = false;
            stopRecording();
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            mediaStreamRef.current?.getTracks().forEach(track => track.stop());
            audioContextRef.current?.close();
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            setTranscript("");
            transcriptRef.current = "";
        } else {
            // Enable Voice Mode
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaStreamRef.current = stream;

                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                audioContextRef.current = new AudioContextClass();
                analyserRef.current = audioContextRef.current.createAnalyser();
                analyserRef.current.fftSize = 256;

                const source = audioContextRef.current.createMediaStreamSource(stream);
                source.connect(analyserRef.current);

                mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });
                mediaRecorderRef.current.ondataavailable = (event) => {
                    if (event.data.size > 0) {
                        audioChunksRef.current.push(event.data);
                    }
                };

                mediaRecorderRef.current.onstop = () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    // Convert blob to base64
                    const reader = new FileReader();
                    reader.readAsDataURL(audioBlob);
                    reader.onloadend = () => {
                        const base64data = reader.result as string;
                        // Strip the "data:audio/webm;base64," prefix
                        const pureBase64 = base64data.split(',')[1];
                        if (pureBase64) {
                            onAudioReadyRef.current(pureBase64, transcriptRef.current);
                        }
                    };
                };

                setIsVoiceMode(true);
                isVoiceModeRef.current = true;
                drawVisualizer();
                monitorVAD();
            } catch (error) {
                console.error("Error accessing microphone", error);
                alert("Microphone access is required for Voice Interaction Mode.");
            }
        }
    };

    const playTTS = useCallback((text: string) => {
        if (!isVoiceModeRef.current) return;
        window.speechSynthesis.cancel(); // cancel any ongoing speech
        const utterance = new SpeechSynthesisUtterance(text);

        // Try to find a good English voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.lang.includes('en-US') && (v.name.includes('Google') || v.name.includes('Samantha'))) || voices[0];
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.rate = 1.05;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    }, []);

    const monitorVAD = () => {
        if (!analyserRef.current || !isVoiceModeRef.current) return;

        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

        const checkVolume = () => {
            if (!analyserRef.current) return;
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((acc, val) => acc + val, 0) / dataArray.length;

            if (average > SILENCE_THRESHOLD) {
                // Speech detected
                if (silenceTimerRef.current) {
                    clearTimeout(silenceTimerRef.current);
                    silenceTimerRef.current = null;
                }
                if (!isRecordingRef.current) {
                    startRecording(); // Barge-in happens inside here
                }
            } else {
                // Silence detected
                if (isRecordingRef.current && !silenceTimerRef.current) {
                    silenceTimerRef.current = setTimeout(() => {
                        stopRecording();
                    }, SILENCE_DURATION_MS);
                }
            }

            if (isVoiceModeRef.current) {
                animationFrameRef.current = requestAnimationFrame(checkVolume);
            }
        };

        checkVolume();
    };

    const drawVisualizer = () => {
        if (!visualizerRef.current || !analyserRef.current) return;
        const canvas = visualizerRef.current;
        const canvasCtx = canvas.getContext("2d");
        if (!canvasCtx) return;

        const WIDTH = canvas.width;
        const HEIGHT = canvas.height;
        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            if (!analyserRef.current) return;
            animationFrameRef.current = requestAnimationFrame(draw);

            analyserRef.current.getByteTimeDomainData(dataArray);

            canvasCtx.fillStyle = "rgb(15, 23, 42)"; // slate-900 
            canvasCtx.fillRect(0, 0, WIDTH, HEIGHT);

            canvasCtx.lineWidth = 2;
            canvasCtx.strokeStyle = isListening ? "rgb(52, 211, 153)" : "rgb(99, 102, 241)"; // emerald or indigo
            canvasCtx.beginPath();

            const sliceWidth = WIDTH * 1.0 / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * HEIGHT / 2;

                if (i === 0) {
                    canvasCtx.moveTo(x, y);
                } else {
                    canvasCtx.lineTo(x, y);
                }
                x += sliceWidth;
            }

            canvasCtx.lineTo(WIDTH, HEIGHT / 2);
            canvasCtx.stroke();
        };

        draw();
    };

    return {
        isVoiceMode,
        isListening,
        transcript,
        toggleVoiceMode,
        visualizerRef,
        startRecording,
        stopRecording,
        playTTS,
        isSpeaking
    };
};

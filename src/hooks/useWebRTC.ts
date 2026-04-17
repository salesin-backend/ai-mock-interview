import { useState, useEffect, useRef, useCallback } from 'react';
import { Socket } from 'socket.io-client';

export function useWebRTC(socket: Socket | null, roomId: string) {
    const [localStream, setLocalStream] = useState<MediaStream | null>(null);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const peerConnection = useRef<RTCPeerConnection | null>(null);

    // Public STUN servers
    const config = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
        ],
    };

    const initMedia = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setLocalStream(stream);
            return stream;
        } catch (error) {
            console.error("Error accessing media devices.", error);
            return null;
        }
    };

    const stopMedia = useCallback(() => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            setLocalStream(null);
        }
        if (remoteStream) {
            setRemoteStream(null);
        }
        if (peerConnection.current) {
            peerConnection.current.close();
            peerConnection.current = null;
        }
    }, [localStream, remoteStream]);

    // Initialize PeerConnection
    const createPeerConnection = (stream: MediaStream) => {
        const pc = new RTCPeerConnection(config);

        pc.onicecandidate = (event) => {
            if (event.candidate && socket) {
                socket.emit('webrtc-ice-candidate', {
                    roomId,
                    candidate: event.candidate,
                });
            }
        };

        pc.ontrack = (event) => {
            setRemoteStream(event.streams[0]);
        };

        stream.getTracks().forEach(track => {
            pc.addTrack(track, stream);
        });

        peerConnection.current = pc;
        return pc;
    };

    useEffect(() => {
        if (!socket || !roomId) return;

        const handleUserJoined = async () => {
            console.log("Other user joined, creating offer...");
            if (!localStream) return;

            const pc = peerConnection.current || createPeerConnection(localStream);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            socket.emit('webrtc-offer', {
                roomId,
                sdp: offer
            });
        };

        const handleOffer = async (data: { sdp: RTCSessionDescriptionInit, senderId: string }) => {
            console.log("Received offer from", data.senderId);
            if (!localStream) return;

            const pc = peerConnection.current || createPeerConnection(localStream);
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));

            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            socket.emit('webrtc-answer', {
                roomId,
                sdp: answer
            });
        };

        const handleAnswer = async (data: { sdp: RTCSessionDescriptionInit, senderId: string }) => {
            console.log("Received answer from", data.senderId);
            const pc = peerConnection.current;
            if (pc && !pc.currentRemoteDescription) {
                await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            }
        };

        const handleIceCandidate = async (data: { candidate: RTCIceCandidateInit, senderId: string }) => {
            const pc = peerConnection.current;
            if (pc) {
                try {
                    await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
                } catch (e) {
                    console.error("Error adding received ice candidate", e);
                }
            }
        };

        socket.on('user-joined', handleUserJoined);
        socket.on('webrtc-offer', handleOffer);
        socket.on('webrtc-answer', handleAnswer);
        socket.on('webrtc-ice-candidate', handleIceCandidate);

        return () => {
            socket.off('user-joined', handleUserJoined);
            socket.off('webrtc-offer', handleOffer);
            socket.off('webrtc-answer', handleAnswer);
            socket.off('webrtc-ice-candidate', handleIceCandidate);
        };
    }, [socket, roomId, localStream]);

    return { localStream, remoteStream, initMedia, stopMedia };
}

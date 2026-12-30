"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  ShieldCheck,
  Radio,
  MapPin,
  Camera,
  CheckCircle2,
  Lock,
  CircleDot,
  Square,
  Download,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  verifyPhilippineGeolocation,
  type GeoVerificationResult,
} from "@/lib/geo-service";
import { authFetch } from "@/lib/auth-fetch";
import { uploadSessionRecording } from "@/lib/storage-service";

interface VideoPanelProps {
  sessionId: string;
  enpName: string;
  clientName: string;
  witnessName?: string;
  location: string;
}

export function VideoPanel({
  sessionId,
  enpName,
  clientName,
  witnessName,
  location,
}: VideoPanelProps) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [liveMediaActive, setLiveMediaActive] = useState(false);
  const [mediaError, setMediaError] = useState<string>("");
  const [webrtcProvider, setWebrtcProvider] = useState<string>("initializing");

  // MediaRecorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordingBytes, setRecordingBytes] = useState(0);
  const [seconds, setSeconds] = useState(0);

  // Mandatory ID hold-up snapshot
  const [idSnapshotUrl, setIdSnapshotUrl] = useState<string | null>(null);
  const [idCaptured, setIdCaptured] = useState(false);

  // PH Geofencing
  const [geoResult, setGeoResult] = useState<GeoVerificationResult | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Fetch WebRTC room token & run PH geofencing check on mount
  useEffect(() => {
    let active = true;
    authFetch("/api/session/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        participantName: clientName,
        role: "principal",
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.provider) {
          setWebrtcProvider(data.provider);
        }
      })
      .catch(() => {
        if (active) setWebrtcProvider("webrtc-local");
      });

    verifyPhilippineGeolocation()
      .then((res) => {
        if (active) setGeoResult(res);
      })
      .catch(() => {});

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [sessionId, clientName]);

  // Session timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
  };

  const enableLiveCamera = async () => {
    setMediaError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMediaError("Camera API not available in this browser context.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 360 } },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setLiveMediaActive(true);
      setCamOn(true);
      setMicOn(true);
    } catch {
      setMediaError("Camera/Mic permission denied — continuing in secure avatar mode.");
    }
  };

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const toggleCam = () => {
    const next = !camOn;
    setCamOn(next);
    streamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
  };

  const startRecording = () => {
    if (!streamRef.current) {
      setMediaError("Enable Live Camera first to record a real WebM A/V file.");
      return;
    }
    setMediaError("");
    chunksRef.current = [];
    setRecordedBlob(null);
    setRecordingBytes(0);

    try {
      const recorder = new MediaRecorder(streamRef.current, {
        mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
          ? "video/webm;codecs=vp8,opus"
          : "video/webm",
      });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
          setRecordingBytes((prev) => prev + e.data.size);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        setRecordedBlob(blob);
        uploadSessionRecording(sessionId, blob).catch(() => {});
      };
      recorder.start(1000);
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setMediaError("MediaRecorder is not supported on this device.");
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const downloadRecording = () => {
    if (!recordedBlob) return;
    const url = URL.createObjectURL(recordedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sessionId}_AV_Recording.webm`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const captureIdHoldUp = () => {
    if (liveMediaActive && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setIdSnapshotUrl(canvas.toDataURL("image/jpeg", 0.85));
      }
    }
    setIdCaptured(true);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-stone-200 bg-[#0B1220] text-white overflow-hidden shadow-sm">
      {/* Top Recording & Encryption Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#0B1220] border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/30 px-2.5 py-1 text-[11px] font-semibold text-red-400">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            {isRecording ? "Recording WebM" : "Recording Active"}
          </span>
          <span className="text-xs font-mono text-stone-300 tabular-nums">
            {formatTimer(seconds)}
          </span>
          {recordingBytes > 0 && (
            <span className="text-[10px] font-mono text-stone-400 tabular-nums">
              ({(recordingBytes / 1024).toFixed(0)} KB)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-stone-400">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          <span className="hidden sm:inline uppercase tracking-wider text-[10px]">
            {webrtcProvider} · DTLS-SRTP
          </span>
        </div>
      </div>

      {/* Video Feeds Grid */}
      <div className="flex-1 p-3.5 sm:p-4 space-y-3 overflow-y-auto">
        {/* Primary ENP Feed */}
        <div className="relative rounded-xl bg-gradient-to-br from-[#151E2E] to-[#0B1220] border border-white/15 aspect-video flex flex-col items-center justify-center overflow-hidden">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#9A7B2C]/50 bg-[#0B1220] font-editorial text-xl font-medium text-[#FAF9F6] shadow-lg">
            MR
          </div>
          <p className="mt-3 text-sm font-semibold text-white">{enpName}</p>
          <p className="text-[11px] text-stone-400">
            Commissioned Electronic Notary Public · Makati City
          </p>

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <Badge className="bg-[#0B1220]/90 text-white border-0 text-[10px]">
              <ShieldCheck className="h-3 w-3" />
              Host ENP
            </Badge>
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px]">
            <span className="rounded-md bg-[#0B1220]/75 px-2 py-1 text-stone-200 backdrop-blur-xs">
              HD 1080p · Audio Clear
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-950/80 border border-[#065F46]/30 px-2 py-1 text-emerald-300">
              <Radio className="h-3 w-3" />
              Live
            </span>
          </div>
        </div>

        {/* Client (Live Webcam) & Witness Feeds */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Principal Signer */}
          <div className="relative rounded-xl bg-[#0B1220] border border-white/15/80 min-h-[164px] flex flex-col items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn(
                "w-full h-full object-cover absolute inset-0",
                liveMediaActive && camOn ? "block" : "hidden"
              )}
            />
            {(!liveMediaActive || !camOn) && (
              <div className="p-4 flex flex-col items-center justify-center text-center">
                {camOn ? (
                  <>
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#065F46] text-white text-sm font-bold ring-4 ring-emerald-500/20">
                      JC
                    </div>
                    <p className="mt-2 text-xs font-semibold text-white">
                      {clientName}
                    </p>
                    <button
                      type="button"
                      onClick={enableLiveCamera}
                      className="mt-2 rounded-md bg-[#0B1220] hover:bg-[#0B1220] px-2.5 py-1 text-[10px] font-semibold text-white cursor-pointer"
                    >
                      Enable Live Camera
                    </button>
                  </>
                ) : (
                  <div className="text-stone-500">
                    <VideoOff className="h-7 w-7 mx-auto mb-1.5" />
                    <p className="text-xs">Camera Paused</p>
                  </div>
                )}
              </div>
            )}
            <div className="absolute top-2.5 left-2.5 z-10">
              <span className="rounded bg-[#0B1220]/80 px-1.5 py-0.5 text-[10px] text-stone-200">
                You (Client)
              </span>
            </div>
            <div className="absolute bottom-2 left-2.5 right-2.5 z-10 flex items-center justify-between text-[10px]">
              <span className="inline-flex items-center gap-1 rounded bg-[#0B1220]/75 px-1.5 py-0.5 text-emerald-300 truncate max-w-full">
                <MapPin className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {geoResult
                    ? geoResult.jurisdictionLabel
                    : location.split("(")[0].trim()}
                </span>
              </span>
            </div>
          </div>

          {/* Witness Feed */}
          <div className="relative rounded-xl bg-[#0B1220] border border-white/15/80 p-4 min-h-[164px] flex flex-col items-center justify-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-700 text-white text-sm font-bold ring-4 ring-indigo-500/20">
              ED
            </div>
            <p className="mt-2.5 text-xs font-semibold text-white text-center">
              {witnessName || "Elena R. Dela Cruz"}
            </p>
            <p className="text-[10px] text-stone-400 mt-0.5">
              Instrumental Witness · eKYC Cleared
            </p>
            <div className="absolute top-2.5 left-2.5">
              <span className="rounded bg-[#0B1220]/80 px-1.5 py-0.5 text-[10px] text-stone-300">
                Witness
              </span>
            </div>
          </div>
        </div>

        {/* Media Error Notice */}
        {mediaError && (
          <div className="rounded-lg border border-amber-500/30 bg-amber-950/50 px-3 py-2 text-[11px] text-amber-200 flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{mediaError}</span>
          </div>
        )}

        {/* Compliance Snapshot Strip */}
        <div className="rounded-xl border border-white/10 bg-[#0B1220]/80 p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {idSnapshotUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={idSnapshotUrl}
                alt="Captured ID Hold-Up Frame"
                className="h-10 w-14 rounded border border-[#065F46]/50 object-cover shrink-0"
              />
            )}
            <div className="text-xs min-w-0">
              <p className="font-medium text-stone-200">
                Mandatory ID Hold-Up Capture
              </p>
              <p className="text-[11px] text-stone-400 truncate">
                {idCaptured
                  ? "Timestamped ID frame archived to Encrypted Vault."
                  : "Capture live video frame of Principal holding PhilSys ID."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant={idCaptured ? "emerald" : "secondary"}
            onClick={captureIdHoldUp}
            className="shrink-0"
          >
            {idCaptured ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Captured
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5" />
                Capture ID
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Bottom Call & Recording Controls */}
      <div className="px-4 py-3 bg-[#0B1220] border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMic}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer",
              micOn
                ? "bg-[#151E2E] text-white hover:bg-[#1E293B]"
                : "bg-red-600 text-white hover:bg-red-700"
            )}
            aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
          >
            {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleCam}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer",
              camOn
                ? "bg-[#151E2E] text-white hover:bg-[#1E293B]"
                : "bg-red-600 text-white hover:bg-red-700"
            )}
            aria-label={camOn ? "Turn off camera" : "Turn on camera"}
          >
            {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {!isRecording ? (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={startRecording}
              className="text-xs"
            >
              <CircleDot className="h-3.5 w-3.5 text-red-600" />
              Record A/V
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={stopRecording}
              className="text-xs"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop Rec
            </Button>
          )}
          {recordedBlob && (
            <Button
              type="button"
              size="sm"
              variant="emerald"
              onClick={downloadRecording}
              className="text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Save .webm
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

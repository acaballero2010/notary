"use client";

import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface VideoPanelProps {
  enpName: string;
  clientName: string;
  witnessName?: string;
  location: string;
}

export function VideoPanel({
  enpName,
  clientName,
  witnessName,
  location,
}: VideoPanelProps) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [idCaptured, setIdCaptured] = useState(false);
  const [seconds, setSeconds] = useState(254);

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

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 bg-slate-950 text-white overflow-hidden shadow-sm">
      {/* Top Recording & Encryption Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 border border-red-500/30 px-2.5 py-1 text-[11px] font-semibold text-red-400">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            Recording Active
          </span>
          <span className="text-xs font-mono text-slate-300 tabular-nums">
            {formatTimer(seconds)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          <span className="hidden sm:inline">WebRTC DTLS-SRTP Encrypted</span>
          <span className="sm:hidden">E2EE</span>
        </div>
      </div>

      {/* Video Feeds Grid */}
      <div className="flex-1 p-3.5 sm:p-4 space-y-3 overflow-y-auto">
        {/* Primary ENP Feed */}
        <div className="relative rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 aspect-video flex flex-col items-center justify-center overflow-hidden">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-700 text-white text-xl font-bold shadow-lg ring-4 ring-blue-500/20">
            MR
          </div>
          <p className="mt-3 text-sm font-semibold text-white">{enpName}</p>
          <p className="text-[11px] text-slate-400">
            Commissioned Electronic Notary Public · Makati City
          </p>

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <Badge className="bg-blue-600/90 text-white border-0 text-[10px]">
              <ShieldCheck className="h-3 w-3" />
              Host ENP
            </Badge>
          </div>
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px]">
            <span className="rounded-md bg-slate-950/75 px-2 py-1 text-slate-200 backdrop-blur-xs">
              HD 1080p · Audio Clear
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-950/80 border border-emerald-500/30 px-2 py-1 text-emerald-300">
              <Radio className="h-3 w-3" />
              Live
            </span>
          </div>
        </div>

        {/* Client & Witness Feeds */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Principal Signer */}
          <div className="relative rounded-xl bg-slate-900 border border-slate-700/80 p-4 min-h-[152px] flex flex-col items-center justify-center">
            {camOn ? (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white text-sm font-bold ring-4 ring-emerald-500/20">
                  JC
                </div>
                <p className="mt-2.5 text-xs font-semibold text-white text-center">
                  {clientName}
                </p>
                <p className="text-[10px] text-emerald-400 mt-0.5">
                  Principal Signer · PhilSys Verified
                </p>
              </>
            ) : (
              <div className="text-center text-slate-500">
                <VideoOff className="h-7 w-7 mx-auto mb-1.5" />
                <p className="text-xs">Camera Paused</p>
              </div>
            )}
            <div className="absolute top-2.5 left-2.5">
              <span className="rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] text-slate-300">
                You (Client)
              </span>
            </div>
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                <span className="truncate">{location.split("(")[0].trim()}</span>
              </span>
            </div>
          </div>

          {/* Witness Feed */}
          <div className="relative rounded-xl bg-slate-900 border border-slate-700/80 p-4 min-h-[152px] flex flex-col items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-700 text-white text-sm font-bold ring-4 ring-indigo-500/20">
              ED
            </div>
            <p className="mt-2.5 text-xs font-semibold text-white text-center">
              {witnessName || "Elena R. Dela Cruz"}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Instrumental Witness · eKYC Cleared
            </p>
            <div className="absolute top-2.5 left-2.5">
              <span className="rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] text-slate-300">
                Witness
              </span>
            </div>
          </div>
        </div>

        {/* Compliance Snapshot Strip */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 flex items-center justify-between gap-3">
          <div className="text-xs">
            <p className="font-medium text-slate-200">
              Mandatory ID Hold-Up Screenshot
            </p>
            <p className="text-[11px] text-slate-400">
              {idCaptured
                ? "Timestamped ID frame archived to Encrypted Vault."
                : "Capture frame of Principal holding physical PhilSys ID."}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={idCaptured ? "emerald" : "secondary"}
            onClick={() => setIdCaptured(true)}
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

      {/* Bottom Call Controls */}
      <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setMicOn(!micOn)}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer",
            micOn
              ? "bg-slate-800 text-white hover:bg-slate-700"
              : "bg-red-600 text-white hover:bg-red-700"
          )}
          aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
        >
          {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setCamOn(!camOn)}
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer",
            camOn
              ? "bg-slate-800 text-white hover:bg-slate-700"
              : "bg-red-600 text-white hover:bg-red-700"
          )}
          aria-label={camOn ? "Turn off camera" : "Turn on camera"}
        >
          {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
        </button>

        <div className="text-[11px] text-slate-400 pl-2 border-l border-slate-800">
          A/V archived for 10 yrs per SC Rules
        </div>
      </div>
    </div>
  );
}

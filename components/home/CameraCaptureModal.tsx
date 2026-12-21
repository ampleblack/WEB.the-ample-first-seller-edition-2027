"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CameraIcon, CheckIcon, XIcon } from "./Icons";

interface CameraCaptureModalProps {
  slotLabel: string;
  capturedCount: number;
  maxPhotos: number;
  onCapture: (file: File) => void | Promise<void>;
  onClose: () => void;
}

export function CameraCaptureModal({
  slotLabel,
  capturedCount,
  maxPhotos,
  onCapture,
  onClose,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  );
  const [activeLens, setActiveLens] = useState<"Back" | "Front" | "Default">(
    "Back"
  );
  const [status, setStatus] = useState<"starting" | "ready" | "error">(
    "starting"
  );
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (preferred: "environment" | "user") => {
      stopStream();
      setStatus("starting");
      setErrorMessage("");

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setStatus("error");
        setErrorMessage(
          "Camera is not supported in this browser. Please use Gallery upload."
        );
        return;
      }

      let stream: MediaStream | null = null;
      let resolvedLens: "Back" | "Front" | "Default" =
        preferred === "environment" ? "Back" : "Front";

      try {
        // Prefer exact requested facingMode first (back camera by default)
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { exact: preferred },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
      } catch {
        // If back camera isn't available, fall back to front camera
        const fallbackMode = preferred === "environment" ? "user" : "environment";
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: fallbackMode },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          });
          resolvedLens = fallbackMode === "user" ? "Front" : "Back";
        } catch {
          // Final fallback: any available camera
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
            resolvedLens = "Default";
          } catch {
            setStatus("error");
            setErrorMessage(
              "Unable to access camera. Allow camera permission or use Gallery."
            );
            return;
          }
        }
      }

      streamRef.current = stream;
      setActiveLens(resolvedLens);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // Ignore autoplay interruption
        }
      }
      setStatus("ready");
    },
    [stopStream]
  );

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      void startCamera(facingMode);
    });
    return () => {
      window.cancelAnimationFrame(id);
      stopStream();
    };
  }, [facingMode, startCamera, stopStream]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const limitReached = capturedCount >= maxPhotos;

  const handleSnap = () => {
    if (limitReached || uploading) return;
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 160);
    setUploadError(null);
    setUploading(true);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setUploading(false);
          setUploadError("Failed to capture photo. Please try again.");
          return;
        }
        const file = new File([blob], `capture-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        void (async () => {
          try {
            await onCapture(file);
          } catch (err) {
            setUploadError(
              err instanceof Error ? err.message : "Failed to upload photo."
            );
          } finally {
            setUploading(false);
          }
        })();
      },
      "image/jpeg",
      0.9
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex h-dvh w-screen flex-col overflow-hidden bg-[#111315] text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`Camera for ${slotLabel}`}
    >
      {/* Top Bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#111315] px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-white">
            {slotLabel}
          </p>
          <p className="text-[12px] text-white/60">
            {activeLens} camera · {capturedCount} / {maxPhotos} captured
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setFacingMode((prev) =>
                prev === "environment" ? "user" : "environment"
              )
            }
            className="inline-flex h-9 cursor-pointer items-center border border-white/25 bg-white/10 px-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/20"
          >
            Switch Cam
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close camera"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Live Viewfinder */}
      <div className="relative min-h-0 flex-1 w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover ${
            activeLens === "Front" ? "-scale-x-100" : ""
          }`}
        />

        {flash && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white/65"
          />
        )}

        {status === "starting" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[14px] font-medium text-white/80">
            Opening camera...
          </div>
        )}

        {status === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#111315] px-6 text-center">
            <CameraIcon className="h-8 w-8 text-white/50" />
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-white/80">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 inline-flex h-10 cursor-pointer items-center bg-white px-5 text-[13.5px] font-semibold text-[#111315]"
            >
              Use Gallery Instead
            </button>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex shrink-0 flex-col gap-3 border-t border-white/10 bg-[#111315] px-4 py-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <span className="text-[12.5px] text-white/60">
            {uploading
              ? "Uploading captured photo..."
              : limitReached
                ? `Maximum ${maxPhotos} photos reached`
                : `Tap Capture (up to ${maxPhotos} photos)`}
          </span>
          {uploadError && (
            <p className="mt-1 text-[12px] font-medium text-red-400">
              {uploadError}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <button
            type="button"
            disabled={status !== "ready" || limitReached || uploading}
            onClick={handleSnap}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 bg-[#2C3E35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#202E27] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CameraIcon className="h-4 w-4" />
            <span>
              {uploading ? "Uploading..." : limitReached ? `Max ${maxPhotos}` : "Capture"}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 bg-white px-5 text-[14px] font-semibold text-[#111315] transition-colors hover:bg-[#ECEFEA]"
          >
            <CheckIcon className="h-4 w-4" />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}

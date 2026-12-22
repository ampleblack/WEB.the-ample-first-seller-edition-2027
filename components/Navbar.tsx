"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AmpleWordmark } from "./AmpleWordmark";
import { useInviteModal } from "./InviteModalContext";
import {
  type CustomerSellerProfile,
  getCustomerSession,
  logoutCustomerSession,
} from "@/lib/customerApi";

export function Navbar() {
  const { openInviteModal } = useInviteModal();
  const [seller, setSeller] = useState<CustomerSellerProfile | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showSoundPrompt, setShowSoundPrompt] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const manuallyPausedRef = useRef(false);

  useEffect(() => {
    const syncSession = () => {
      const ses = getCustomerSession();
      setSeller(ses?.seller ?? null);
    };
    const timer = window.setTimeout(syncSession, 0);
    window.addEventListener("ample-customer-session-changed", syncSession);
    window.addEventListener("storage", syncSession);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("ample-customer-session-changed", syncSession);
      window.removeEventListener("storage", syncSession);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.5;

    const emitMusicState = (playing: boolean) => {
      (window as Window & { __ampleMusicPlaying?: boolean }).__ampleMusicPlaying = playing;
      window.dispatchEvent(
        new CustomEvent("ample-music-state", { detail: { playing } })
      );
    };

    const handlePlay = () => {
      setIsSpinning(true);
      emitMusicState(true);
    };
    const handlePause = () => {
      setIsSpinning(false);
      emitMusicState(false);
    };
    const handleError = () => {
      setIsSpinning(false);
      emitMusicState(false);
    };

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);

    // Show the sound prompt cleanly without blocking hydration with a 3.9MB audio download
    // Disabled: users can toggle sound anytime from the top CD button
    // setShowSoundPrompt(true);

    return () => {
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  const enableSound = () => {
    const audio = audioRef.current;
    manuallyPausedRef.current = false;
    setShowSoundPrompt(false);
    if (!audio) return;

    audio.muted = false;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setIsSpinning(true))
        .catch(() => setIsSpinning(false));
    }
  };

  const continueMuted = () => {
    const audio = audioRef.current;
    manuallyPausedRef.current = true;
    setShowSoundPrompt(false);
    if (audio && !audio.paused) {
      audio.pause();
    }
    setIsSpinning(false);
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    setShowSoundPrompt(false);
    if (!audio) return;

    if (audio.paused) {
      manuallyPausedRef.current = false;
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsSpinning(true))
          .catch(() => setIsSpinning(false));
      }
    } else {
      manuallyPausedRef.current = true;
      audio.pause();
      setIsSpinning(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/music/christmas.mp3"
        loop
        playsInline
        preload="none"
      />

      <header className="sticky top-0 z-50 w-full bg-transparent backdrop-blur-sm">
        <nav
          className="relative flex h-[64px] w-full items-center justify-between px-4 sm:h-[72px] sm:px-8 lg:px-10"
          aria-label="Primary navigation"
        >
          {/* Left: AMPLE 1st Seller Edition */}
          <Link
            href="/"
            className="relative z-10 inline-flex shrink-0 items-center gap-2 transition-opacity duration-200 hover:opacity-80 sm:gap-3"
            aria-label="AMPLE 1st Seller Edition Home"
          >
            <AmpleWordmark
              showThe={false}
              idPrefix="nav-ample"
              className="h-[14px] w-auto sm:h-[17px]"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black/80 sm:text-[12px] sm:tracking-[0.14em]">
              1st
              <span className="hidden xl:inline"> Seller Edition</span>
            </span>
          </Link>

          {/* Center: Official ample.black Logo Wordmark (tablet & desktop so mobile never collides) */}
          <Link
            href="/"
            aria-label="ample.black"
            className="absolute top-1/2 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 items-center transition-opacity duration-200 hover:opacity-80 md:inline-flex"
          >
            <Image
              src="/logo/wordmark-new.png"
              alt="ample.black"
              width={456}
              height={248}
              className="h-7 w-auto object-contain invert lg:h-8"
              priority
            />
          </Link>

          {/* Right: Vintage Animated CD Reel + Play/Pause Control + Primary Action Button */}
          <div className="relative z-20 flex shrink-0 items-center gap-2.5 sm:gap-4">
            <div
              data-audio-control="true"
              className="inline-flex items-center rounded-full border border-black/15 bg-white/85 py-[3px] pr-2 pl-[3px] backdrop-blur-sm transition-colors hover:border-black/30 sm:pr-2.5"
            >
              {/* Spinning vintage CD */}
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isSpinning ? "Pause music disc" : "Play music disc"}
                aria-pressed={isSpinning}
                title={isSpinning ? "Pause" : "Play"}
                className="group relative flex h-[32px] w-[32px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1 sm:h-[34px] sm:w-[34px]"
              >
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className={`pointer-events-none h-full w-full drop-shadow-[0_1px_4px_rgba(0,0,0,0.18)] ${isSpinning ? "animate-cd-spin" : "animate-cd-spin-paused"
                    }`}
                >
                  <defs>
                    <radialGradient id="cd-metal" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#d4d4d8" />
                      <stop offset="32%" stopColor="#f4f4f5" />
                      <stop offset="68%" stopColor="#a1a1aa" />
                      <stop offset="88%" stopColor="#e4e4e7" />
                      <stop offset="100%" stopColor="#71717a" />
                    </radialGradient>

                    <linearGradient
                      id="cd-sheen-a"
                      x1="10"
                      y1="10"
                      x2="54"
                      y2="54"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#ff2244" stopOpacity="0.45" />
                      <stop offset="28%" stopColor="#ffd92e" stopOpacity="0.28" />
                      <stop offset="52%" stopColor="#ffffff" stopOpacity="0.1" />
                      <stop offset="76%" stopColor="#00e6a8" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#00d8ff" stopOpacity="0.52" />
                    </linearGradient>

                    <linearGradient
                      id="cd-sheen-b"
                      x1="54"
                      y1="10"
                      x2="10"
                      y2="54"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
                      <stop offset="48%" stopColor="#ffffff" stopOpacity="0" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.55" />
                    </linearGradient>
                  </defs>

                  <circle cx="32" cy="32" r="30" fill="url(#cd-metal)" />
                  <circle cx="32" cy="32" r="30" fill="url(#cd-sheen-a)" />
                  <circle cx="32" cy="32" r="30" fill="url(#cd-sheen-b)" opacity="0.55" />

                  <path
                    d="M32 32 L11 11 A29.5 29.5 0 0 1 25 3.5 Z"
                    fill="#FFFFFF"
                    opacity="0.58"
                  />
                  <path
                    d="M32 32 L53 53 A29.5 29.5 0 0 1 39 60.5 Z"
                    fill="#FFFFFF"
                    opacity="0.52"
                  />

                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    stroke="#000000"
                    strokeOpacity="0.12"
                    strokeWidth="0.6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="22"
                    stroke="#000000"
                    strokeOpacity="0.1"
                    strokeWidth="0.6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="18"
                    stroke="#000000"
                    strokeOpacity="0.12"
                    strokeWidth="0.6"
                  />

                  <circle
                    cx="32"
                    cy="32"
                    r="29.5"
                    stroke="#000000"
                    strokeOpacity="0.28"
                    strokeWidth="1"
                  />

                  <circle cx="32" cy="32" r="12.5" fill="#111111" />
                  <circle
                    cx="32"
                    cy="32"
                    r="10.5"
                    stroke="#ffffff"
                    strokeOpacity="0.22"
                    strokeWidth="0.6"
                  />

                  <circle cx="32" cy="32" r="6.5" fill="#e4e4e7" />
                  <circle
                    cx="32"
                    cy="32"
                    r="6.5"
                    stroke="#000000"
                    strokeOpacity="0.25"
                    strokeWidth="0.6"
                  />

                  <circle cx="32" cy="32" r="3.6" fill="#FFFFFF" />
                  <circle
                    cx="32"
                    cy="32"
                    r="3.6"
                    stroke="#000000"
                    strokeOpacity="0.32"
                    strokeWidth="0.7"
                  />
                </svg>
              </button>

              {/* Hairline reel connector */}
              <span
                aria-hidden="true"
                className={`h-px w-2.5 transition-colors duration-300 sm:w-3 ${isSpinning ? "bg-black/45" : "bg-black/15"
                  }`}
              />

              {/* Connected Play / Pause Icon Button */}
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isSpinning ? "Pause music" : "Play music"}
                aria-pressed={isSpinning}
                title={isSpinning ? "Pause" : "Play"}
                className="flex h-[26px] w-[26px] cursor-pointer touch-manipulation items-center justify-center rounded-full bg-black text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-1 sm:h-[24px] sm:w-[24px]"
              >
                {isSpinning ? (
                  <svg
                    width="9"
                    height="9"
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    className="pointer-events-none"
                    aria-hidden="true"
                  >
                    <rect x="2" y="1.5" width="3" height="9" rx="0.5" />
                    <rect x="7" y="1.5" width="3" height="9" rx="0.5" />
                  </svg>
                ) : (
                  <svg
                    width="9"
                    height="9"
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    className="pointer-events-none translate-x-[0.5px]"
                    aria-hidden="true"
                  >
                    <path d="M2.5 1.5L10.5 6L2.5 10.5V1.5Z" />
                  </svg>
                )}
              </button>
            </div>

            {seller ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/home"
                  className="inline-flex h-[36px] shrink-0 items-center gap-2 rounded-[2px] border border-black/20 bg-white/90 px-2.5 text-black transition-colors hover:border-black sm:h-[40px] sm:px-3.5"
                  style={{ fontFamily: "var(--font-inter), sans-serif" }}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden bg-black text-[10px] font-bold text-white">
                    {seller.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={seller.avatarUrl}
                        alt={seller.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      seller.name
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((p) => p[0]?.toUpperCase() ?? "")
                        .join("")
                    )}
                  </span>
                  <span className="hidden max-w-[140px] truncate text-[12px] font-semibold sm:inline">
                    {seller.name}
                  </span>
                  <span className="border border-black/15 bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-black/80">
                    {seller.asrId}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void logoutCustomerSession()}
                  title="Log out"
                  className="hidden h-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-black/15 px-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-black/70 transition-colors hover:border-black hover:text-black sm:inline-flex sm:h-[40px]"
                  style={{ fontFamily: "var(--font-inter), sans-serif" }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openInviteModal}
                className="inline-flex h-[36px] shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[2px] bg-black px-3.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:h-[40px] sm:px-6 sm:text-[12px] sm:tracking-[0.14em]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Verify<span className="hidden sm:inline">&nbsp;My Invite</span>
              </button>
            )}
          </div>
        </nav>
      </header>

      {/* Clean Sound Experience Prompt (commented out — users can toggle sound from the top CD button) */}
      {/* {showSoundPrompt && (
        <div
          role="dialog"
          aria-label="Sound experience preference"
          className="fixed bottom-5 left-1/2 z-[90] w-[min(360px,calc(100vw-2rem))] -translate-x-1/2 rounded-none border border-black/15 bg-white/92 p-4 text-black shadow-[0_20px_50px_-15px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:bottom-7 sm:p-5"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px]"
            style={{
              background:
                "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
            }}
          />
          <p
            className="text-[14px] font-bold tracking-[-0.01em] text-black sm:text-[15px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Enable sound experience?
          </p>
          <p
            className="mt-1 text-[12.5px] leading-[1.45] text-black/60"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Play ambient music while exploring The Ample.
          </p>
          <div className="mt-3.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={enableSound}
              className="inline-flex h-[38px] flex-1 cursor-pointer touch-manipulation items-center justify-center rounded-none bg-black px-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-neutral-800"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Play Sound
            </button>
            <button
              type="button"
              onClick={continueMuted}
              className="inline-flex h-[38px] cursor-pointer touch-manipulation items-center justify-center rounded-none border border-black/25 bg-white px-4 text-[11px] font-bold uppercase tracking-[0.14em] text-black/75 transition-colors hover:border-black hover:text-black"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Mute
            </button>
          </div>
        </div>
      )} */}
    </>
  );
}

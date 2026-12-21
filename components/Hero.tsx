"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AmpleWordmark, TextWithGradientE } from "./AmpleWordmark";
import { useInviteModal } from "./InviteModalContext";

const APP_PREVIEW_VIDEO_URL = "https://cdn.norest.in/ample_app_demo.mp4";

export function Hero() {
  const { openInviteModal } = useInviteModal();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    const win = window as Window & { __ampleMusicPlaying?: boolean };
    if (typeof win.__ampleMusicPlaying === "boolean") {
      setMusicPlaying(win.__ampleMusicPlaying);
    }
    const onMusicState = (e: Event) => {
      const detail = (e as CustomEvent<{ playing?: boolean }>).detail;
      setMusicPlaying(Boolean(detail?.playing));
    };
    window.addEventListener("ample-music-state", onMusicState);
    return () => window.removeEventListener("ample-music-state", onMusicState);
  }, []);

  useEffect(() => {
    if (!previewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewOpen]);

  return (
    <section className="relative flex w-full flex-col bg-white text-black">
      {/* Main Hero Canvas — pure white background */}
      <div className="relative flex min-h-[calc(100svh-64px)] w-full flex-col items-center justify-center overflow-hidden bg-white px-4 pt-6 pb-10 sm:min-h-[calc(100svh-72px)] sm:px-8 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-14">
        {/* Hero Foreground Content */}
        <div className="relative z-10 flex w-full max-w-[1260px] flex-col items-center text-center">
          {/* Mobile/Small-device Official Logo (positioned higher with generous space above THE) */}
          <div className="pointer-events-none mb-16 flex justify-center sm:mb-20 md:hidden">
            <Image
              src="/logo/wordmark-new.png"
              alt="ample.black"
              width={456}
              height={248}
              className="h-9 w-auto object-contain invert sm:h-11"
              priority
            />
          </div>

          {/* THE AMPLE Giant Centerpiece Wordmark with festive Santa cap & hanging stocking */}
          <h1 className="pointer-events-none relative w-full max-w-[1160px] select-none overflow-visible">
            <span className="sr-only">THE AMPLE — FIRST SELLER EDITION</span>

            {/* Crisp Santa Hat perched on the top-left of the wordmark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 96"
              width="112"
              height="90"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                position: "absolute",
                top: "-18px",
                left: "2%",
                width: "clamp(48px, 8vw, 108px)",
                height: "auto",
                transform: musicPlaying
                  ? "rotate(-12deg) scale(1)"
                  : "rotate(-12deg) scale(0.9)",
                opacity: musicPlaying ? 1 : 0,
                transition: "opacity 900ms ease, transform 900ms ease",
                zIndex: 20,
                pointerEvents: "none",
                filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.14))",
              }}
            >
              <path
                d="M16 64 C22 24, 58 6, 98 22 C106 25, 110 35, 108 46 C96 34, 80 32, 66 39 C54 46, 46 56, 46 66 Z"
                fill="#C81E2B"
              />
              <path
                d="M18 64 C25 28, 56 12, 92 24 C74 23, 52 34, 42 64 Z"
                fill="#E02F3D"
              />
              <path
                d="M36 42 C46 26, 66 19, 86 23"
                stroke="#FF8A93"
                strokeOpacity="0.45"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <rect x="8" y="60" width="66" height="20" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="18" cy="64" r="6" fill="#FFFFFF" />
              <circle cx="32" cy="61" r="6.5" fill="#FFFFFF" />
              <circle cx="48" cy="61" r="6" fill="#FFFFFF" />
              <circle cx="64" cy="65" r="6" fill="#FFFFFF" />
              <circle cx="107" cy="49" r="10.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            </svg>

            {/* Hanging Christmas Stocking gently swaying on the right edge */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 120"
              width="58"
              height="87"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                position: "absolute",
                top: "26%",
                right: "1%",
                width: "clamp(26px, 4.8vw, 58px)",
                height: "auto",
                transformOrigin: "top center",
                opacity: musicPlaying ? 1 : 0,
                transition: "opacity 900ms ease",
                zIndex: 20,
                pointerEvents: "none",
                filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.14))",
                animation: musicPlaying
                  ? "stocking-sway 4.2s ease-in-out infinite"
                  : "none",
              }}
            >
              <path d="M40 4 L40 24" stroke="#991B1B" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="20" y="20" width="40" height="16" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <path
                d="M24 36 H56 V70 C56 80, 50 86, 42 90 L32 95 C20 101, 10 92, 14 81 C17 72, 24 68, 24 62 Z"
                fill="#C81E2B"
              />
              <path d="M14 81 C18 76, 26 78, 27 86 L25 94 C17 95, 11 89, 14 81 Z" fill="#F8FAFC" />
              <path d="M48 64 C52 64, 56 67, 56 71 C56 76, 52 80, 48 81 Z" fill="#F8FAFC" />
              <line x1="25" y1="43" x2="55" y2="43" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.7" />
            </svg>

            <AmpleWordmark
              showThe
              idPrefix="hero-ample"
              className="pointer-events-none mx-auto h-auto w-full overflow-visible"
            />
          </h1>

          <style jsx>{`
            @keyframes stocking-sway {
              0%,
              100% {
                transform: rotate(-5deg);
              }
              50% {
                transform: rotate(6deg);
              }
            }
            @media (prefers-reduced-motion: reduce) {
              @keyframes stocking-sway {
                0%,
                100% {
                  transform: rotate(0deg);
                }
              }
            }
          `}</style>

          {/* First Seller Edition Line — every E styled with the signature gradient */}
          <p className="animate-edition-compress pointer-events-none mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[13px] font-bold uppercase tracking-[0.18em] text-black sm:mt-5 sm:gap-x-10 sm:text-[22px] sm:tracking-[0.26em] md:gap-x-12 md:text-[26px]">
            <span className="inline-flex items-center whitespace-nowrap">
              FIRST
            </span>
            <span className="inline-flex items-center whitespace-nowrap">
              <TextWithGradientE
                text="SELLER"
                idPrefix="edition-seller-e"
                eClassName="inline-block h-[0.72em] w-[0.88em] align-[-0.02em] -ml-[0.06em] mr-[0.2em]"
              />
            </span>
            <span className="inline-flex items-center whitespace-nowrap">
              <TextWithGradientE
                text="EDITION"
                idPrefix="edition-edition-e"
                eClassName="inline-block h-[0.72em] w-[0.88em] align-[-0.02em] mr-[0.2em]"
              />
            </span>
          </p>

          {/* CTA Buttons */}
          <div className="pointer-events-auto relative z-30 mt-8 flex w-full max-w-[320px] flex-col items-stretch justify-center gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-[3px] bg-black px-8 text-[13px] font-bold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:-translate-y-[1px] hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:h-[50px] sm:px-9 sm:text-[14px]"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Preview the App
            </button>
            <button
              type="button"
              onClick={openInviteModal}
              className="inline-flex h-[48px] cursor-pointer items-center justify-center rounded-[3px] border-[1.5px] border-black/35 bg-white px-8 text-[13px] font-bold uppercase tracking-[0.14em] text-black transition-all duration-200 hover:-translate-y-[1px] hover:border-black hover:bg-black/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:h-[50px] sm:px-9 sm:text-[14px]"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Verify My Invite
            </button>
          </div>

          {/* Big 2027 Watermark Below Buttons */}
          <span
            aria-hidden="true"
            className="pointer-events-none mt-8 block select-none text-center text-[clamp(84px,22vw,280px)] font-bold leading-[0.88] tracking-[-0.03em] text-black/[0.11] sm:mt-10"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            2027
          </span>
        </div>
      </div>

      {/* Full-Screen App Preview Video Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xl sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="App Preview"
          onClick={() => setPreviewOpen(false)}
        >
          <button
            type="button"
            onClick={() => setPreviewOpen(false)}
            aria-label="Close app preview"
            className="fixed top-4 right-4 z-[60] flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/15 text-sm text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black sm:top-6 sm:right-6"
          >
            <span aria-hidden="true">✕</span>
          </button>

          <video
            src={APP_PREVIEW_VIDEO_URL}
            controls
            autoPlay
            playsInline
            preload="auto"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] max-w-[92vw] rounded-[4px] bg-black object-contain shadow-2xl"
          />
        </div>
      )}
    </section>
  );
}

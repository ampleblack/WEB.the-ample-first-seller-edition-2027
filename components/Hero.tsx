"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AmpleWordmark, TextWithGradientE } from "./AmpleWordmark";
import { useInviteModal } from "./InviteModalContext";

const APP_PREVIEW_VIDEO_URL = "https://cdn.norest.in/ample_app_demo.mp4";

export function Hero() {
  const { openInviteModal } = useInviteModal();
  const [previewOpen, setPreviewOpen] = useState(false);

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

          {/* THE AMPLE Giant Centerpiece Wordmark */}
          <h1 className="pointer-events-none w-full max-w-[1160px] select-none overflow-visible">
            <span className="sr-only">THE AMPLE — FIRST SELLER EDITION</span>
            <AmpleWordmark
              showThe
              idPrefix="hero-ample"
              className="pointer-events-none mx-auto h-auto w-full overflow-visible"
            />
          </h1>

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

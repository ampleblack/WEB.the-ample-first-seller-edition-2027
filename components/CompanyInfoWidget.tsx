"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

export function CompanyInfoWidget() {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isOpen = hovered || pinned;

  useEffect(() => {
    if (!pinned) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setPinned(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinned(false);
        setHovered(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [pinned]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="fixed right-5 bottom-5 z-40 sm:right-7 sm:bottom-7"
    >
      {/* Popover Panel (opens on hover or click) */}
      <div
        role="region"
        aria-label="Company and founders details"
        className={`absolute right-0 bottom-full mb-3 w-[min(330px,calc(100vw-2.5rem))] origin-bottom-right rounded-none border border-black/15 bg-white/90 p-5 text-black shadow-[0_24px_60px_-20px_rgba(0,0,0,0.24)] backdrop-blur-xl transition-all duration-200 sm:p-6 ${isOpen
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-2 scale-[0.97] opacity-0"
          }`}
      >
        {/* Subtle signature spectrum top hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
          }}
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 pb-3.5">
          <Image
            src="/logo/wordmark-new.png"
            alt="ample.black"
            width={456}
            height={248}
            className="h-5 w-auto object-contain invert"
          />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
            Info
          </span>
        </div>

        {/* Company Details */}
        <div className="mt-4 flex flex-col gap-3 text-[12.5px]">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
              Operated By
            </p>
            <p
              className="mt-0.5 text-[14px] font-semibold text-black"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Intellaris Private Limited
            </p>
          </div>

          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
              Platform
            </p>
            <p
              className="mt-0.5 leading-[1.5] text-black/65"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Integrated consumer technology platform bringing curated commerce,
              personal credit facilitation, and everyday payment services
              together.
            </p>
          </div>

          {/* Founder Block (Focused) */}
          <div className="border-t border-black/10 pt-3.5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">
              Founder
            </p>
            <div className="mt-2.5 flex items-center gap-3.5">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-none border border-black/15 bg-neutral-100">
                <Image
                  src="/me/passport.png"
                  alt="Ripun Basumatary"
                  fill
                  sizes="56px"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p
                  className="truncate text-[15px] font-bold leading-[1.2] tracking-[-0.015em] text-black"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  Ripun Basumatary
                </p>
                <p
                  className="mt-0.5 text-[12px] leading-[1.35] text-black/60"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  Founder &amp; MD, Intellaris Private Limited
                </p>
                <a
                  href="mailto:founder@ample.black"
                  className="mt-1 inline-block font-mono text-[11px] font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-70"
                >
                  founder@ample.black
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Translucent Frosted-Glass Square Trigger */}
      <button
        type="button"
        onClick={() => setPinned((prev) => !prev)}
        aria-label={
          pinned ? "Close company details" : "Show company and founders details"
        }
        aria-expanded={isOpen}
        className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-none border bg-white/55 text-black backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:h-12 sm:w-12 ${isOpen
          ? "border-black bg-white/80"
          : "border-black/20 hover:border-black hover:bg-white/75"
          }`}
      >
        {pinned ? (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <line x1="12" y1="11" x2="12" y2="16" />
            <circle cx="12" cy="8" r="0.6" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}

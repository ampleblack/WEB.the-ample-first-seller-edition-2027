"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useInviteModal } from "../InviteModalContext";

interface CategoryItem {
  index: string;
  title: string;
  subtitle: string;
  image?: string;
  artwork?: React.ReactNode;
}

function AudioArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <defs>
        <linearGradient id="cat-audio-p" x1="60" y1="30" x2="180" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff2244" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#ffd92e" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#00d8ff" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="176" rx="56" ry="8" fill="#000" opacity="0.06" />
      <path d="M62 118V92C62 56.6 88 30 120 30C152 30 178 56.6 178 92V118" stroke="#111" strokeWidth="10" strokeLinecap="round" />
      <path d="M72 92C72 62 93.5 40 120 40C146.5 40 168 62 168 92" stroke="url(#cat-audio-p)" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="46" y="98" width="34" height="62" rx="15" fill="#0F0F0F" />
      <rect x="54" y="106" width="18" height="46" rx="8" fill="#2A2A2A" />
      <rect x="160" y="98" width="34" height="62" rx="15" fill="#0F0F0F" />
      <rect x="168" y="106" width="18" height="46" rx="8" fill="#2A2A2A" />
    </svg>
  );
}

function HomeLivingArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <defs>
        <linearGradient id="cat-vase-g" x1="72" y1="40" x2="140" y2="168" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DCDFE4" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="176" rx="64" ry="8" fill="#000" opacity="0.06" />
      <path d="M90 36H118L116 62C132 76 138 100 138 122C138 150 128 168 104 168C80 168 70 150 70 122C70 100 76 76 92 62L90 36Z" fill="url(#cat-vase-g)" stroke="#111" strokeWidth="1.5" strokeOpacity="0.18" />
      <path d="M128 144H178C178 160 166 168 153 168C140 168 128 160 128 144Z" fill="#141414" />
      <ellipse cx="153" cy="144" rx="25" ry="5" fill="#2B2B2B" />
    </svg>
  );
}

function FragranceArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <defs>
        <linearGradient id="cat-frag-p" x1="74" y1="68" x2="166" y2="168" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff2244" stopOpacity="0.2" />
          <stop offset="45%" stopColor="#ffd92e" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#00d8ff" stopOpacity="0.26" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="176" rx="54" ry="8" fill="#000" opacity="0.06" />
      <rect x="98" y="30" width="44" height="32" rx="2" fill="#0F0F0F" />
      <rect x="110" y="62" width="20" height="8" fill="#D1D5DB" />
      <rect x="74" y="70" width="92" height="98" rx="4" fill="#F8F9FA" stroke="#111" strokeWidth="1.5" strokeOpacity="0.18" />
      <rect x="82" y="82" width="76" height="76" rx="2" fill="url(#cat-frag-p)" />
      <rect x="98" y="108" width="44" height="24" fill="#FFF" opacity="0.88" />
    </svg>
  );
}

function EyewearArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <ellipse cx="120" cy="158" rx="76" ry="8" fill="#000" opacity="0.055" />
      <path d="M36 90L62 74H106L110 92" stroke="#111" strokeWidth="4" strokeLinecap="round" />
      <path d="M204 90L178 74H134L130 92" stroke="#111" strokeWidth="4" strokeLinecap="round" />
      <rect x="34" y="88" width="74" height="44" rx="12" fill="#0E0E0E" />
      <rect x="132" y="88" width="74" height="44" rx="12" fill="#0E0E0E" />
      <path d="M108 102C113 96 127 96 132 102" stroke="#0E0E0E" strokeWidth="6" strokeLinecap="round" />
      <line x1="46" y1="98" x2="68" y2="122" stroke="#00d8ff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
      <line x1="144" y1="98" x2="166" y2="122" stroke="#ff5d28" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

function LeatherGoodsArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <ellipse cx="120" cy="176" rx="58" ry="8" fill="#000" opacity="0.06" />
      <path d="M92 78V54C92 38.5 104.5 26 120 26C135.5 26 148 38.5 148 54V78" stroke="#111" strokeWidth="6" strokeLinecap="round" />
      <rect x="64" y="76" width="112" height="92" rx="6" fill="#0E0E0E" />
      <path d="M64 82C64 78.7 66.7 76 70 76H170C173.3 76 176 78.7 176 82V118L120 132L64 118V82Z" fill="#1B1B1B" />
      <rect x="114" y="122" width="12" height="16" rx="2" fill="#E5E7EB" />
    </svg>
  );
}

function KitchenArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <ellipse cx="120" cy="176" rx="58" ry="8" fill="#000" opacity="0.06" />
      <path d="M84 150C62 146 56 122 44 82" stroke="#141414" strokeWidth="8" strokeLinecap="round" />
      <path d="M156 90H174C184 90 190 98 190 112C190 128 182 138 170 140H156" stroke="#141414" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M86 82H154L162 162H78L86 82Z" fill="#111" />
      <rect x="94" y="68" width="52" height="14" rx="2" fill="#232323" />
      <circle cx="120" cy="60" r="8" fill="#111" />
      <rect x="70" y="162" width="100" height="8" rx="1" fill="#262626" />
    </svg>
  );
}

function ApparelArt() {
  return (
    <svg viewBox="0 0 240 200" fill="none" className="h-full w-full">
      <ellipse cx="120" cy="172" rx="70" ry="8" fill="#000" opacity="0.06" />
      <rect x="52" y="128" width="136" height="36" rx="6" fill="#181818" />
      <rect x="58" y="92" width="124" height="36" rx="6" fill="#D4D7DC" />
      <rect x="64" y="56" width="112" height="36" rx="6" fill="#F4F5F7" stroke="#111" strokeWidth="1.2" strokeOpacity="0.14" />
    </svg>
  );
}

const CATEGORIES: CategoryItem[] = [
  { index: "01", title: "Audio", subtitle: "Precision sound", artwork: <AudioArt /> },
  { index: "02", title: "Skincare", subtitle: "Daily rituals", image: "/images/cat-skincare.png" },
  { index: "03", title: "Watches", subtitle: "Timeless form", image: "/images/cat-watches.png" },
  { index: "04", title: "Home & Living", subtitle: "Sculptural objects", artwork: <HomeLivingArt /> },
  { index: "05", title: "Fragrance", subtitle: "Signature scents", artwork: <FragranceArt /> },
  { index: "06", title: "Eyewear", subtitle: "Modern optics", artwork: <EyewearArt /> },
  { index: "07", title: "Lighting", subtitle: "Architectural glow", image: "/images/cat-lighting.png" },
  { index: "08", title: "Leather Goods", subtitle: "Structured carry", artwork: <LeatherGoodsArt /> },
  { index: "09", title: "Kitchen", subtitle: "Minimal tools", artwork: <KitchenArt /> },
  { index: "10", title: "Apparel", subtitle: "Essential layers", artwork: <ApparelArt /> },
];

export function CategoriesSection() {
  const { openInviteModal } = useInviteModal();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [translateX, setTranslateX] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      if (!section || !track) return;

      const rect = section.getBoundingClientRect();
      const totalScrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
      // Finish horizontal travel at 86% of sticky scroll so the last card + right margin
      // rest fully in view before transitioning to the next section.
      const travelEnd = totalScrollable * 0.86;
      const scrolled = Math.min(Math.max(-rect.top, 0), travelEnd);
      const progress = scrolled / Math.max(travelEnd, 1);

      const parent = track.parentElement;
      if (!parent) return;
      const parentStyle = window.getComputedStyle(parent);
      const padLeft = parseFloat(parentStyle.paddingLeft) || 0;
      const padRight = parseFloat(parentStyle.paddingRight) || 0;
      const contentWidth = parent.clientWidth - padLeft - padRight;
      const maxShift = Math.max(track.scrollWidth - contentWidth, 0);
      setTranslateX(-progress * maxShift);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <section
      id="categories"
      ref={sectionRef}
      className="relative w-full bg-white text-black"
      style={{ height: "320vh" }}
    >
      {/* Sticky viewport while vertical scroll drives horizontal cards */}
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden bg-white py-12">
        {/* Clean, focused editorial header */}
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="max-w-[780px]">
            <h2
              className="text-[clamp(1.85rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-black"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Exceptional products. Across categories.
            </h2>
          </div>
        </div>

        {/* Horizontal scroll-linked card track — left-aligned with the header */}
        <div className="mt-12 w-full sm:mt-14">
          <div className="mx-auto w-full max-w-[1320px] overflow-visible px-5 sm:px-8 lg:px-10">
            <div
              ref={trackRef}
              className="flex w-max items-stretch gap-5 will-change-transform sm:gap-6"
              style={{
                transform: `translate3d(${translateX}px, 0, 0)`,
                transition: "transform 80ms linear",
              }}
            >
            {CATEGORIES.map((category) => (
              <article
                key={category.index}
                className="group flex w-[255px] shrink-0 flex-col rounded-none border border-black/12 bg-white p-5 transition-colors duration-300 hover:border-black sm:w-[320px] sm:p-7 lg:w-[350px]"
              >
                {/* Pure white minimal studio product visual */}
                <div className="relative flex h-[170px] w-full items-center justify-center overflow-hidden bg-white transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:h-[230px]">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.title}
                      fill
                      sizes="(max-width: 768px) 280px, 350px"
                      className="object-contain object-center"
                    />
                  ) : (
                    category.artwork
                  )}
                </div>

                {/* Aligned typography */}
                <div className="mt-6 flex flex-1 flex-col border-t border-black/10 pt-5 text-left">
                  <span className="font-mono text-[11px] font-semibold leading-none tracking-[0.16em] text-black/40">
                    {category.index}
                  </span>
                  <h3
                    className="mt-2.5 text-[22px] font-bold leading-[1.15] tracking-[-0.025em] text-black sm:text-[24px]"
                    style={{
                      fontFamily:
                        "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                    }}
                  >
                    {category.title}
                  </h3>
                  <p
                    className="mt-auto pt-1.5 text-[14px] font-normal text-black/55 sm:text-[15px]"
                    style={{
                      fontFamily:
                        "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                    }}
                  >
                    {category.subtitle}
                  </p>
                </div>
              </article>
            ))}

            {/* Closing Onboarding Callout Card */}
            <article className="relative flex w-[300px] shrink-0 flex-col justify-between overflow-hidden rounded-none border border-black bg-black p-7 text-white sm:w-[340px] sm:p-8 lg:w-[370px]">
              {/* Subtle signature spectrum top bar */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{
                  background:
                    "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
                }}
              />

              <div>
                <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-white/45">
                  + MORE
                </span>
                <h3
                  className="mt-5 text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-[32px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  More categories.
                  <br />
                  Yours could be next.
                </h3>
                <p
                  className="mt-4 text-[15px] leading-[1.55] text-white/65 sm:text-[16px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  Get onboarded early and tell us about your product.
                </p>
              </div>

              <button
                type="button"
                onClick={openInviteModal}
                className="mt-8 inline-flex h-[46px] w-fit cursor-pointer items-center justify-center rounded-[2px] bg-white px-6 text-[12px] font-bold uppercase tracking-[0.14em] text-black transition-all duration-200 hover:-translate-y-[1px] hover:bg-neutral-100"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Get Onboarded &rarr;
              </button>
            </article>

            {/* Right breathing-room spacer matching container padding */}
            <div aria-hidden="true" className="w-6 shrink-0 sm:w-10 lg:w-14" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

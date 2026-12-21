"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

const HIGHLIGHTS = ["No tech needed", "₹0 to join", "We visit your shop"];

export function WhyInvitedSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsFocused(entry.isIntersecting);
      },
      {
        threshold: [0.35, 0.55],
        rootMargin: "-10% 0px -10% 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="why-invited"
      ref={sectionRef}
      className="relative w-full py-20 sm:py-28 lg:py-36"
    >
      {/* Fixed non-blocking blur backdrop that dims/blurs all other sections while focused here */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 bg-white/80 backdrop-blur-md transition-opacity duration-500 ease-out motion-reduce:transition-none ${
          isFocused ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Clean, eye-catching focused spotlight card */}
      <div className="relative z-40 mx-auto w-full max-w-[960px] px-5 sm:px-8">
        <div
          className={`relative border bg-white px-6 py-10 text-center transition-all duration-500 ease-out motion-reduce:transform-none motion-reduce:transition-none sm:px-14 sm:py-14 ${
            isFocused
              ? "scale-100 border-black/25 shadow-[0_32px_90px_-30px_rgba(0,0,0,0.22)]"
              : "scale-[0.985] border-black/12 shadow-none"
          }`}
        >
          {/* Signature spectrum top hairline */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{
              background:
                "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
            }}
          />

          {/* Centered bold eyebrow */}
          <div className="inline-flex flex-col items-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-black sm:text-[12px]">
              First Seller Edition
            </p>
            <div
              aria-hidden="true"
              className="mt-2 h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
              }}
            />
          </div>

          {/* Bigger, cleaner illustration */}
          <div className="relative mx-auto mt-6 aspect-[4/3] w-full max-w-[280px] overflow-hidden bg-white sm:mt-8 sm:max-w-[380px]">
            <Image
              src="/images/invited-special.jpg"
              alt="A sealed personal invitation card beside a local shop."
              fill
              sizes="(max-width: 768px) 88vw, 400px"
              className="object-contain object-center mix-blend-multiply"
            />
          </div>

          {/* Big, punchy headline */}
          <h2
            className="mx-auto mt-6 max-w-[680px] text-[clamp(2.1rem,5.4vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.035em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            We invited you first.
          </h2>

          {/* One simple line */}
          <p
            className="mx-auto mt-4 max-w-[480px] text-[17px] leading-[1.55] text-black/65 sm:text-[19px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Forget the rest of this page. We come to your shop and set up your
            online store for free.
          </p>

          {/* 3 crisp pill-style highlights */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {HIGHLIGHTS.map((item) => (
              <span
                key={item}
                className="border border-black/15 bg-neutral-50 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-black sm:text-[12px]"
              >
                {item}
              </span>
            ))}
          </div>

          {/* Single bold action */}
          <a
            href="tel:+919101765870"
            className="mt-9 inline-flex h-[54px] w-full items-center justify-center whitespace-nowrap rounded-none bg-black px-8 text-[15px] font-bold tracking-[0.02em] text-white transition-colors hover:bg-neutral-800 sm:h-[56px] sm:w-auto sm:px-10 sm:text-[16px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Call +91 9101765870
          </a>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    step: "01",
    title: "Check your invitation",
    description: "Enter your Ample Seller Reference (ASR).",
  },
  {
    step: "02",
    title: "Complete your profile",
    description: "Provide your business and store information.",
  },
  {
    step: "03",
    title: "Build your catalogue",
    description: "Upload your products, photographs and pricing.",
  },
  {
    step: "04",
    title: "Review & curation",
    description: "Our team reviews your store and products.",
  },
  {
    step: "05",
    title: "Go live",
    description: "Approved products become available when Ample Store launches.",
  },
];

export function HowItWorksSection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const el = timelineRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.62;
      const raw = (viewportMid - rect.top) / Math.max(rect.height, 1);
      setProgress(Math.min(1, Math.max(0, raw)));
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
      id="how-it-works"
      className="w-full bg-white text-black"
    >
      <div className="mx-auto w-full max-w-[1260px] px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:py-32">
        {/* Centered bold header */}
        <div className="mx-auto max-w-[780px] text-center">
          <h2
            className="text-[clamp(2.25rem,6vw,5rem)] font-bold leading-[1] tracking-[-0.04em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            How it works.
          </h2>
        </div>

        {/* Long alternating left / right tree with center progress line */}
        <div ref={timelineRef} className="relative mt-20 sm:mt-24">
          {/* Base hairline trunk (left on mobile, exact center on md+) */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[15px] w-[2px] bg-black/10 md:left-1/2 md:-translate-x-1/2"
          />

          {/* Live animated spectrum progress line */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-[15px] w-[2px] origin-top transition-[height] duration-150 ease-out md:left-1/2 md:-translate-x-1/2"
            style={{
              height: `${progress * 100}%`,
              background:
                "linear-gradient(180deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
            }}
          />

          {/* Tree Branches */}
          <ol className="relative flex flex-col gap-12 md:gap-20 lg:gap-24">
            {STEPS.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              const stepThreshold = idx / Math.max(STEPS.length - 1, 1);
              const isActive = progress >= stepThreshold - 0.04;

              return (
                <li
                  key={item.step}
                  className="relative grid grid-cols-1 items-center md:grid-cols-2"
                >
                  {/* Center / Trunk Node Dot */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-[16px] z-10 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border-2 bg-white transition-all duration-300 md:left-1/2 ${
                      isActive
                        ? "scale-110 border-black"
                        : "scale-100 border-black/25"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                        isActive ? "bg-black" : "bg-black/20"
                      }`}
                    />
                  </div>

                  {/* Horizontal Branch Connector Line (desktop only) */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 hidden h-[1.5px] w-10 -translate-y-1/2 transition-colors duration-300 md:block lg:w-14 ${
                      isLeft ? "right-1/2 mr-[10px]" : "left-1/2 ml-[10px]"
                    } ${isActive ? "bg-black" : "bg-black/15"}`}
                  />

                  {/* Card wrapper placed left or right */}
                  <div
                    className={`pl-12 md:pl-0 ${
                      isLeft
                        ? "md:col-start-1 md:pr-12 md:text-right lg:pr-16"
                        : "md:col-start-2 md:pl-12 md:text-left lg:pl-16"
                    }`}
                  >
                    <article
                      className={`inline-block w-full max-w-[460px] rounded-none border bg-white p-5 text-left transition-all duration-300 sm:p-8 lg:p-10 ${
                        isLeft ? "md:ml-auto md:text-right" : "md:mr-auto"
                      } ${
                        isActive
                          ? "border-black shadow-[0_14px_40px_-24px_rgba(0,0,0,0.28)]"
                          : "border-black/12"
                      }`}
                    >
                      <span
                        className={`font-mono text-[12px] font-bold tracking-[0.18em] transition-colors duration-300 ${
                          isActive ? "text-black" : "text-black/40"
                        }`}
                      >
                        {item.step}
                      </span>
                      <h3
                        className="mt-2.5 text-[21px] font-bold leading-[1.12] tracking-[-0.025em] text-black sm:mt-3 sm:text-[28px] lg:text-[30px]"
                        style={{
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="mt-3 text-[16px] font-normal leading-[1.55] text-black/65 sm:text-[17px]"
                        style={{
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }}
                      >
                        {item.description}
                      </p>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

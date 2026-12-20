import React from "react";
import Link from "next/link";
import { AmpleWordmark } from "@/components/AmpleWordmark";
import { Footer } from "@/components/Footer";

export interface LegalSection {
  heading: string;
  body: string[];
}

export function LegalPageLayout({
  title,
  summary,
  updatedAt = "December 2026",
  sections,
}: {
  title: string;
  summary: string;
  updatedAt?: string;
  sections: LegalSection[];
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-black">
      {/* Minimal Header */}
      <header className="sticky top-0 z-50 w-full border-b border-black/10 bg-white/90 px-5 py-4 backdrop-blur-md sm:px-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-80 sm:gap-3"
            aria-label="AMPLE 1st Seller Edition Home"
          >
            <AmpleWordmark
              showThe={false}
              idPrefix="legal-ample"
              className="h-[15px] w-auto sm:h-[17px]"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black/80 sm:text-[12px] sm:tracking-[0.14em]">
              1st
              <span className="hidden sm:inline"> Seller Edition</span>
            </span>
          </Link>

          <Link
            href="/"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black/60 transition-colors hover:text-black"
          >
            &larr; Back to Home
          </Link>
        </div>
      </header>

      {/* Main Legal Document Content */}
      <main className="font-inter flex-1 px-5 py-16 sm:px-10 sm:py-24">
        <article className="mx-auto w-full max-w-3xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">
            Ample Black · Intellaris Private Limited
          </p>
          <h1
            className="mt-4 text-[clamp(2.2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            {title}
          </h1>
          <p className="mt-5 text-[16px] leading-[1.65] text-black/65 sm:text-[18px]">
            {summary}
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-black/45">
            Last updated: {updatedAt}
          </p>

          <div className="mt-12 flex flex-col divide-y divide-black/10 border-t border-b border-black/10">
            {sections.map((section, idx) => (
              <section key={section.heading} className="py-8 sm:py-9">
                <h2 className="text-[19px] font-semibold tracking-[-0.015em] text-black sm:text-[21px]">
                  <span className="mr-2.5 font-mono text-[12px] font-medium text-black/40">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  {section.heading}
                </h2>
                <div className="mt-3.5 flex flex-col gap-3 text-[14.5px] leading-[1.7] text-black/70 sm:text-[15px]">
                  {section.body.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-none border border-black/12 bg-neutral-50 p-6 text-[13.5px] leading-[1.6] text-black/65">
            Questions about this document? Contact us at{" "}
            <a
              href="mailto:founder@ample.black"
              className="font-medium text-black underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              founder@ample.black
            </a>
            .
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}

"use client";

import React from "react";

const CONTACT_PHONE_DISPLAY = "+91 9101765870";
const CONTACT_PHONE_TEL = "+919101765870";
const CONTACT_WHATSAPP_NUMBER = "919101765870";
const CONTACT_EMAIL = "founder@ample.black";

const WHATSAPP_MESSAGE =
  "Hi Ample team, I'm interested in joining the Ample First Seller Edition.";
const EMAIL_SUBJECT = "Show Interest — Ample First Seller Edition";

const WHATSAPP_URL = `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  WHATSAPP_MESSAGE
)}`;
const MAILTO_URL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  EMAIL_SUBJECT
)}&body=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export function ShowInterestSection() {
  return (
    <section
      id="show-interest"
      className="w-full bg-white px-5 py-10 text-black sm:py-12"
    >
      <div className="relative mx-auto flex aspect-square w-full max-w-[340px] flex-col items-center justify-between border border-black/15 bg-white p-6 text-center sm:p-7">
        {/* Signature spectrum top hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{
            background:
              "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
          }}
        />

        <div>
          <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-black/55">
            Show Interest
          </p>
          <h2
            className="mt-2 text-[22px] font-bold leading-[1.15] tracking-[-0.025em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Want to sell on Ample?
          </h2>
        </div>

        <div className="flex w-full flex-col gap-2.5">
          {/* Call */}
          <a
            href={`tel:${CONTACT_PHONE_TEL}`}
            className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-none bg-black px-4 text-[12.5px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-neutral-800"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <span>Call {CONTACT_PHONE_DISPLAY}</span>
          </a>

          {/* WhatsApp (prefilled) */}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-none bg-[#16a34a] px-4 text-[12.5px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#15803d]"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
            <span>WhatsApp</span>
          </a>

          {/* Email */}
          <a
            href={MAILTO_URL}
            className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-none border border-black/20 bg-white px-4 text-[12.5px] font-bold uppercase tracking-[0.12em] text-black transition-colors hover:border-black hover:bg-neutral-50"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            <span>Email Us</span>
          </a>
        </div>

        <p className="font-mono text-[10.5px] text-black/45">{CONTACT_EMAIL}</p>
      </div>
    </section>
  );
}

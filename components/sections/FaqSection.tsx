"use client";

import React, { useState } from "react";

const FAQS = [
  {
    question: "What is the First Seller Edition?",
    answer:
      "The Ample First Seller Edition is an exclusive pre-launch cohort for selected businesses to set up their storefront, curate products, and prepare for day one ahead of the official Ample Store launch.",
  },
  {
    question: "Who can participate?",
    answer:
      "Selected brands and businesses that receive an official Ample invitation pamphlet with a valid Ample Seller Reference (ASR) ID are eligible to join the First Seller Edition.",
  },
  {
    question: "What is an ASR ID?",
    answer:
      "Your Ample Seller Reference (ASR) ID is a unique code printed on your official invitation pamphlet. You use it in the invitation section above to verify your spot and unlock your seller workspace.",
  },
  {
    question: "Is there a registration fee?",
    answer:
      "No. Registration and early onboarding for invited First Seller Edition businesses are completely free of charge.",
  },
  {
    question: "Can I upload products before launch?",
    answer:
      "Yes. Once your seller profile is complete, you can upload your product catalogue, photography, descriptions, and pricing ahead of launch so our team can review everything early.",
  },
  {
    question: "When will my products become available to customers?",
    answer:
      "Approved products automatically go live when Ample Store officially launches in 2027.",
  },
  {
    question: "What happens after the official launch?",
    answer:
      "Your storefront continues running seamlessly on Ample Store with founding seller recognition, ongoing seller assistance, and eligibility for future curated collections.",
  },
  {
    question: "How can I contact my Ample representative?",
    answer:
      "Once you verify your ASR ID and access your seller workspace, you will find direct contact details for your dedicated Ample onboarding representative inside your dashboard.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      className="w-full bg-white text-black"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:py-32">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left: Clean editorial header */}
          <div className="lg:col-span-5">
            <h2
              className="text-[clamp(2rem,5vw,4.25rem)] font-bold leading-[1.03] tracking-[-0.035em] text-black"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Frequently asked questions.
            </h2>
          </div>

          {/* Right: Hairline accordion list */}
          <div className="border-t border-black/12 lg:col-span-7">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="border-b border-black/12">
                  <button
                    type="button"
                    onClick={() => toggle(idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left transition-colors hover:text-black/75 sm:py-7"
                  >
                    <span
                      className="text-[18px] font-bold leading-[1.3] tracking-[-0.015em] text-black sm:text-[20px]"
                      style={{
                        fontFamily:
                          "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                      }}
                    >
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`relative flex h-6 w-6 shrink-0 items-center justify-center transition-transform duration-300 ${
                        isOpen ? "rotate-45" : "rotate-0"
                      }`}
                    >
                      <span className="h-[1.5px] w-4 bg-black" />
                      <span className="absolute h-4 w-[1.5px] bg-black" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pb-6 pr-8 sm:pb-7 sm:pr-12">
                      <p
                        className="max-w-[600px] text-[15px] leading-[1.65] text-black/65 sm:text-[16px]"
                        style={{
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }}
                      >
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

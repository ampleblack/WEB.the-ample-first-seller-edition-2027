"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

const SELLER_BENEFITS = [
  {
    index: "01",
    eyebrow: "Keep what you earn",
    title: "0% Platform Fee.",
    summary: "If you sell for ₹1,000, you keep ₹1,000.",
    description:
      "We do not take any commission or platform fee from your sales. All the money from your product stays with you.",
    image: "/images/benefit-zero-fee.jpg",
    alt: "Coins and banknotes flowing unbroken into an open matte black cash box with a check mark, showing you keep 100 percent of your money.",
  },
  {
    index: "02",
    eyebrow: "We come to you",
    title: "Free Pickup.",
    summary: "You do not have to go anywhere.",
    description:
      "When a customer orders something from your shop, just pack the box. Our delivery partner comes right to your doorstep and picks it up for free.",
    image: "/images/benefit-free-pickup.jpg",
    alt: "A delivery scooter arriving along a dashed path to pick up a sealed parcel sitting on a local shop doorstep.",
  },
  {
    index: "03",
    eyebrow: "Zero risk for you",
    title: "No Loss on Returns.",
    summary: "If a box comes back, we pay for it.",
    description:
      "Sometimes a customer sends an order back. You will not go into a loss because of that — our company pays the return cost and protects your shop.",
    image: "/images/benefit-return-protection.jpg",
    alt: "A returned delivery box approaching a shop and stack of coins protected inside a black dome with a soft rainbow rim.",
  },
  {
    index: "04",
    eyebrow: "Your money stays safe",
    title: "No Auto Deduction.",
    summary: "Nothing is ever cut without your knowledge.",
    description:
      "We never automatically cut return fees or surprise charges from your account. Your balance stays locked, clear, and completely safe.",
    image: "/images/benefit-no-deduction.jpg",
    alt: "A locked matte black safe holding stacked coins behind a clear glass door with a small rainbow-striped padlock.",
  },
];

const DAILY_PROCESS = [
  {
    index: "01",
    title: "Order comes in",
    text: "You get a notification on your phone.",
  },
  {
    index: "02",
    title: "You pack it",
    text: "Pack the item just like you do in your shop.",
  },
  {
    index: "03",
    title: "We deliver",
    text: "We pick up the box and deliver it to the buyer.",
  },
  {
    index: "04",
    title: "You get paid",
    text: "Your full payment comes straight to you.",
  },
];

const ONBOARDING_STEPS = [
  {
    index: "01",
    title: "Employee visits your shop",
    text: "Give us a call and an Ample team member will come directly to your shop.",
  },
  {
    index: "02",
    title: "Simple K1 form",
    text: "We help you fill out a short, simple K1 form right there with you.",
  },
  {
    index: "03",
    title: "Digital onboarding",
    text: "Your online store account is set up and verified digitally.",
  },
  {
    index: "04",
    title: "First 4 products listed",
    text: "Our employee lists your first 4 products for you. After that, you can list more in your own way.",
  },
];

export function WhatIsAmpleSection() {
  const storyRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = storyRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="what-is-ample"
      className="w-full overflow-x-clip bg-white text-black"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        {/* Simple, warm story intro */}
        <div className="mx-auto max-w-[760px] text-center">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-black/45 sm:text-[12px]">
            In Simple Words
          </p>
          <h2
            className="mt-4 text-[clamp(2rem,5vw,3.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Your shop. Now on everyone&apos;s phone.
          </h2>
          <p
            className="mx-auto mt-5 max-w-[600px] text-[16px] leading-[1.7] text-black/65 sm:text-[18px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Today, people buy things from their phone on apps like{" "}
            <strong className="font-semibold text-black">Flipkart</strong>.
            <br />
            <strong className="font-semibold text-black">Ample Store</strong>{" "}
            helps your shop do the same — easy to understand, and free for our
            first sellers.
          </p>
        </div>

        {/* Custom illustration integrated seamlessly onto pure white bg */}
        <div className="mx-auto mt-10 w-full max-w-[1040px] sm:mt-12">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-white sm:aspect-[2/1]">
            <Image
              src="/images/story-store.jpg"
              alt="Simple visual story showing a local shop moving onto a phone app and reaching a buyer at home"
              fill
              sizes="(max-width: 768px) 96vw, 1040px"
              className="object-contain object-center mix-blend-multiply"
              priority
            />
          </div>
        </div>

        {/* Single big, bold, left-aligned animated story */}
        <div className="mx-auto mt-10 max-w-[1040px] border-t border-black/10 pt-10 text-left sm:mt-12 sm:pt-12">
          <div ref={storyRef}>
            <p
              className={`text-[clamp(1.2rem,2.4vw,1.65rem)] font-bold leading-[1.4] tracking-[-0.02em] text-black/55 transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
                inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
              }`}
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              You already have a good shop and real products people want to buy.
              Right now, mostly people nearby know about you.
            </p>

            <div
              className={`my-6 transition-all delay-100 duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none sm:my-8 ${
                inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
            >
              <p
                className="break-words text-[clamp(2rem,6.4vw,5.2rem)] font-bold leading-[1.03] tracking-[-0.04em] text-black"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                We want to bring your store online and sell with us — just like
                Flipkart.
              </p>
              <div
                aria-hidden="true"
                className="mt-5 h-[4px] w-full max-w-[320px] sm:mt-6 sm:h-[5px] sm:max-w-[420px]"
                style={{
                  background:
                    "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
                }}
              />
            </div>

            <p
              className={`text-[clamp(1.2rem,2.4vw,1.65rem)] font-bold leading-[1.4] tracking-[-0.02em] text-black/55 transition-all delay-200 duration-700 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
                inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
              }`}
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Don&apos;t worry about the app or the setup; we will help you add
              your shop and products step by step, so customers can order straight
              from their phone.
            </p>
          </div>

          {/* Section-by-section benefits — one at a time with custom illustration */}
          <div className="mt-20 border-t border-black/10 pt-14 sm:mt-24 sm:pt-16">
            <div className="max-w-[680px]">
              <div className="inline-flex flex-col items-start">
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-black sm:text-[13px]">
                  What&apos;s Your Benefit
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
              <h3
                className="mt-5 text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-black"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Four simple promises to every seller.
              </h3>
            </div>

            <div className="mt-12 divide-y divide-black/10 sm:mt-16">
              {SELLER_BENEFITS.map((benefit, idx) => {
                const reverseOnDesktop = idx % 2 === 1;
                return (
                  <article
                    key={benefit.index}
                    className="grid grid-cols-1 items-center gap-8 py-12 sm:py-16 md:grid-cols-12 md:gap-12 lg:py-20"
                  >
                    {/* Illustration */}
                    <div
                      className={`md:col-span-6 ${
                        reverseOnDesktop ? "md:order-2" : "md:order-1"
                      }`}
                    >
                      <div className="relative mx-auto aspect-square w-full max-w-[290px] overflow-hidden bg-white sm:max-w-[380px] lg:max-w-[420px]">
                        <Image
                          src={benefit.image}
                          alt={benefit.alt}
                          fill
                          sizes="(max-width: 768px) 90vw, 420px"
                          className="object-contain object-center mix-blend-multiply"
                        />
                      </div>
                    </div>

                    {/* Clear, large plain-language explanation */}
                    <div
                      className={`text-left md:col-span-6 ${
                        reverseOnDesktop ? "md:order-1" : "md:order-2"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-black/40">
                          {benefit.index}
                        </span>
                        <span className="h-px w-8 bg-black/15" aria-hidden="true" />
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black/55">
                          {benefit.eyebrow}
                        </span>
                      </div>

                      <h4
                        className="mt-4 text-[clamp(2rem,4.4vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-black"
                        style={{
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }}
                      >
                        {benefit.title}
                      </h4>

                      <p
                        className="mt-4 text-[18px] font-semibold leading-[1.45] text-black sm:text-[20px]"
                        style={{
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }}
                      >
                        {benefit.summary}
                      </p>

                      <p
                        className="mt-3 max-w-[460px] text-[16px] leading-[1.7] text-black/65 sm:text-[17px]"
                        style={{
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }}
                      >
                        {benefit.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Should you join — ₹0 fee & simple offline-like process */}
          <div className="mt-16 border-t border-black/10 pt-14 sm:mt-20 sm:pt-16">
            <div className="max-w-[740px]">
              <div className="inline-flex flex-col items-start">
                <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-black sm:text-[13px]">
                  Should You Join?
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

              <h3
                className="mt-5 text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-black"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Registration is ₹0.
                <br />
                Your shop runs the same.
              </h3>

              <p
                className="mt-5 max-w-[640px] text-[17px] leading-[1.7] text-black/65 sm:text-[18px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                You do not need to change how you run your business. Keep
                managing your offline shop the same way you do today. When an
                online order arrives, you simply{" "}
                <strong className="font-semibold text-black">pack it</strong>,{" "}
                <strong className="font-semibold text-black">we deliver it</strong>
                , and{" "}
                <strong className="font-semibold text-black">you get paid</strong>.
              </p>
            </div>

            {/* 4-step process illustration integrated seamlessly on white */}
            <div className="mt-10 w-full sm:mt-12">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-white sm:aspect-[16/7]">
                <Image
                  src="/images/should-you-join.jpg"
                  alt="Four-step process: order notification arrives on phone, parcel is packed, delivery scooter delivers it to a home, and payment arrives safely in a cash box."
                  fill
                  sizes="(max-width: 768px) 96vw, 1040px"
                  className="object-contain object-center mix-blend-multiply"
                />
              </div>
            </div>

            {/* 4 short step captions */}
            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-black/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {DAILY_PROCESS.map((step) => (
                <div key={step.index}>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-black/40">
                    {step.index}
                  </span>
                  <h4
                    className="mt-2 text-[19px] font-bold leading-[1.2] tracking-[-0.02em] text-black sm:text-[20px]"
                    style={{
                      fontFamily:
                        "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                    }}
                  >
                    {step.title}
                  </h4>
                  <p
                    className="mt-1.5 text-[14.5px] leading-[1.55] text-black/65"
                    style={{
                      fontFamily:
                        "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                    }}
                  >
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* How to get onboarded — contact number + 4-step in-person flow */}
          <div className="mt-16 border-t border-black/10 pt-14 sm:mt-20 sm:pt-16">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-[680px]">
                <div className="inline-flex flex-col items-start">
                  <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-black sm:text-[13px]">
                    How to Get Onboarded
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

                <h3
                  className="mt-5 text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.03em] text-black"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  We come to your shop and set it up for you.
                </h3>

                <p
                  className="mt-5 max-w-[600px] text-[17px] leading-[1.7] text-black/65 sm:text-[18px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  Just give us a call. Our employee will visit your shop, help
                  you fill a simple{" "}
                  <strong className="font-semibold text-black">K1 form</strong>,
                  finish your digital onboarding, and list your first{" "}
                  <strong className="font-semibold text-black">
                    4 products
                  </strong>
                  . After that, you can list your products in your own way.
                </p>
              </div>

              {/* Prominent contact number box */}
              <a
                href="tel:+919101765870"
                className="group relative inline-flex w-full shrink-0 flex-col border border-black/20 bg-neutral-50/80 px-5 py-4 transition-colors hover:border-black hover:bg-black hover:text-white sm:w-fit sm:px-7 sm:py-5"
              >
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-black/50 transition-colors group-hover:text-white/65">
                  Call to Get Started
                </span>
                <span
                  className="mt-1.5 whitespace-nowrap text-[22px] font-bold leading-none tracking-[-0.02em] text-black transition-colors group-hover:text-white sm:text-[26px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  +91 9101765870
                </span>
              </a>
            </div>

            {/* Onboarding illustration integrated seamlessly on white */}
            <div className="mt-10 w-full sm:mt-12">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-white sm:aspect-[16/7]">
                <Image
                  src="/images/onboarding-process.jpg"
                  alt="Four-step onboarding flow: an Ample employee visits your shop, fills a simple K1 form, completes digital onboarding on a phone, and lists your first four products."
                  fill
                  sizes="(max-width: 768px) 96vw, 1040px"
                  className="object-contain object-center mix-blend-multiply"
                />
              </div>
            </div>

            {/* Step-by-step stacked rows — one step per section */}
            <div className="mt-8 divide-y divide-black/10 border-t border-black/10 sm:mt-10">
              {ONBOARDING_STEPS.map((step) => (
                <article
                  key={step.index}
                  className="grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:items-baseline sm:gap-8 sm:py-10"
                >
                  <div className="sm:col-span-2">
                    <span className="font-mono text-[13px] font-bold tracking-[0.16em] text-black/40">
                      STEP {step.index}
                    </span>
                  </div>
                  <div className="sm:col-span-5">
                    <h4
                      className="text-[24px] font-bold leading-[1.15] tracking-[-0.025em] text-black sm:text-[28px]"
                      style={{
                        fontFamily:
                          "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                      }}
                    >
                      {step.title}
                    </h4>
                  </div>
                  <div className="sm:col-span-5">
                    <p
                      className="text-[16px] leading-[1.65] text-black/65 sm:text-[17px]"
                      style={{
                        fontFamily:
                          "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                      }}
                    >
                      {step.text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Clear, reassuring next step aligned left */}
          <div className="mt-4 flex flex-col items-start gap-4 border-t border-black/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
            <p
              className="max-w-[520px] text-[15px] leading-[1.6] text-black/65 sm:text-[16px]"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              We open to the public in{" "}
              <strong className="font-semibold text-black">2027</strong>. If you
              received our invitation card, you can join now for free.
            </p>
            <a
              href="#invite"
              className="inline-flex h-[48px] w-full shrink-0 items-center justify-center rounded-none bg-black px-8 text-[12.5px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-neutral-800 sm:w-auto"
              style={{
                fontFamily:
                  "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
              }}
            >
              Check My Invitation &rarr;
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

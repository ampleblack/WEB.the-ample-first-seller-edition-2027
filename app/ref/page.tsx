"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AmpleWordmark } from "@/components/AmpleWordmark";
import {
  InvitationResultCard,
  type VerifiedInvitation,
} from "@/components/InvitationResultCard";
import { CustomerApiError, lookupInvitation } from "@/lib/customerApi";

export default function RefPage() {
  const [asrId, setAsrId] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "checking" | "error" | "found" | "not_found"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [matchedInvitation, setMatchedInvitation] =
    useState<VerifiedInvitation | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = asrId.trim().toUpperCase();

    if (!cleaned) {
      setStatus("error");
      return;
    }

    setStatus("checking");
    setErrorMsg(null);
    setMatchedInvitation(null);
    try {
      const res = await lookupInvitation(cleaned);
      setMatchedInvitation({
        asrId: cleaned,
        sellerName: res.profile.name,
        businessName: res.profile.storeName,
        avatar: res.profile.avatarUrl,
        lookupToken: res.lookupToken,
        expiresIn: res.expiresIn,
      });
      setStatus("found");
    } catch (err) {
      setErrorMsg(
        err instanceof CustomerApiError
          ? err.message
          : "No matching invitation found."
      );
      setStatus("not_found");
    }
  };

  const isFound = status === "found" && matchedInvitation !== null;

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-black">
      {/* Minimal Header */}
      <header className="w-full px-5 py-5 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-80 sm:gap-3"
            aria-label="AMPLE 1st Seller Edition Home"
          >
            <AmpleWordmark
              showThe={false}
              idPrefix="ref-ample"
              className="h-[15px] w-auto sm:h-[17px]"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black/80 sm:text-[12px] sm:tracking-[0.14em]">
              1st
              <span className="hidden sm:inline"> Seller Edition</span>
            </span>
          </Link>

          <Link
            href="/"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black/55 transition-colors hover:text-black"
          >
            &larr; Back to Home
          </Link>
        </div>
      </header>

      {/* Centered ASR ID Prompt or Focused Pending Status */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 pt-6 pb-20 sm:px-8">
        <div className="w-full max-w-[500px]">
          {/* Official Logo */}
          <div className="mb-10 flex justify-center">
            <Image
              src="/logo/wordmark-new.png"
              alt="ample.black"
              width={456}
              height={248}
              className="h-9 w-auto object-contain invert sm:h-10"
              priority
            />
          </div>

          {isFound && matchedInvitation ? (
            <div>
              <InvitationResultCard invitation={matchedInvitation} />
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setMatchedInvitation(null);
                  }}
                  className="cursor-pointer font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-black/55 underline underline-offset-4 transition-colors hover:text-black"
                >
                  Check another ID
                </button>
              </div>
            </div>
          ) : (
            <div className="relative rounded-none border border-black/15 bg-white p-6 text-black shadow-[0_24px_70px_-28px_rgba(0,0,0,0.2)] sm:p-10">
              {/* Subtle signature spectrum top hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{
                  background:
                    "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
                }}
              />

              <h1
                className="text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-black sm:text-[32px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Your invitation awaits.
              </h1>
              <p
                className="mt-3 text-[14.5px] leading-[1.55] text-black/60 sm:text-[15px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Enter the Ample Seller Reference printed on your invitation
                pamphlet to verify your invite and access your workspace.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-7 flex flex-col"
                noValidate
              >
                <label
                  htmlFor="ref-asr-id-input"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/60"
                >
                  Ample Seller Reference
                </label>

                <input
                  ref={inputRef}
                  id="ref-asr-id-input"
                  type="text"
                  value={asrId}
                  onChange={(e) => {
                    setAsrId(e.target.value.toUpperCase());
                    if (status !== "idle") {
                      setStatus("idle");
                      setMatchedInvitation(null);
                    }
                  }}
                  placeholder="Enter your ASR ID"
                  autoComplete="off"
                  spellCheck={false}
                  className={`mt-2.5 h-[54px] w-full rounded-none border bg-white px-4 font-mono text-[15px] tracking-[0.08em] text-black placeholder:text-black/35 focus:outline-none sm:text-[16px] ${status === "error"
                      ? "border-red-600 focus:border-red-600"
                      : "border-black/25 focus:border-black"
                    }`}
                />

                {status === "error" && (
                  <p className="mt-2 font-mono text-[12px] text-red-600">
                    Please enter your ASR ID to continue.
                  </p>
                )}

                {status === "not_found" && (
                  <p className="mt-2 font-mono text-[12px] text-black/70">
                    {errorMsg ??
                      `No matching invitation found for ${asrId.trim().toUpperCase()}.`}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "checking"}
                  className="mt-5 inline-flex h-[52px] w-full cursor-pointer items-center justify-center rounded-none bg-black px-8 text-[12.5px] font-bold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-60"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {status === "checking" ? "Checking..." : "Check invitation →"}
                </button>
              </form>

              {status === "found" && matchedInvitation && (
                <InvitationResultCard invitation={matchedInvitation} />
              )}

              {/* Expandable help note */}
              <div className="mt-5 border-t border-black/10 pt-4">
                <button
                  type="button"
                  onClick={() => setShowHelp((prev) => !prev)}
                  className="cursor-pointer font-mono text-[12px] font-medium text-black/60 underline underline-offset-4 transition-colors hover:text-black"
                  aria-expanded={showHelp}
                >
                  Where can I find my ASR ID?
                </button>

                {showHelp && (
                  <p
                    className="mt-2.5 text-[13.5px] leading-[1.55] text-black/60"
                    style={{
                      fontFamily:
                        "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                    }}
                  >
                    Your unique Ample Seller Reference (ASR) ID is printed on the
                    back of your official Ample First Seller Edition invitation
                    pamphlet.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

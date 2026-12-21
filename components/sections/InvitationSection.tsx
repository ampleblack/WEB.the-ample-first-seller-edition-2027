"use client";

import React, { useState } from "react";
import {
  InvitationResultCard,
  type VerifiedInvitation,
} from "../InvitationResultCard";
import { CustomerApiError, lookupInvitation } from "@/lib/customerApi";

export function InvitationSection() {
  const [asrId, setAsrId] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "checking" | "error" | "found" | "not_found"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [matchedInvitation, setMatchedInvitation] =
    useState<VerifiedInvitation | null>(null);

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
    <section
      id="invite"
      className="w-full bg-white px-5 py-16 text-black sm:px-8 sm:py-24 lg:px-10 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1320px]">
        {isFound && matchedInvitation ? (
          <div className="mx-auto w-full max-w-[560px]">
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
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left: Clean editorial headline & explanation */}
            <div className="lg:col-span-6">
              <h2
                className="text-[clamp(2.1rem,5.4vw,4.6rem)] font-bold leading-[1.03] tracking-[-0.035em] text-black"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Your invitation awaits.
              </h2>
              <p
                className="mt-6 max-w-[520px] text-[17px] font-normal leading-[1.6] text-black/65 sm:text-[19px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Enter the Ample Seller Reference printed on your invitation
                pamphlet to check your invitation and access your seller
                workspace.
              </p>
            </div>

            {/* Right: Sharp non-rounded ASR check panel */}
            <div className="lg:col-span-6">
              <div className="relative rounded-none border border-black/15 bg-white p-7 sm:p-10 lg:p-12">
                {/* Subtle signature spectrum top hairline */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{
                    background:
                      "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
                  }}
                />

                <form onSubmit={handleSubmit} className="flex flex-col" noValidate>
                  <label
                    htmlFor="asr-id-input"
                    className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/60 sm:text-[12px]"
                  >
                    Ample Seller Reference
                  </label>

                  <input
                    id="asr-id-input"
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
                    className={`mt-3 h-[54px] w-full rounded-none border bg-white px-4 font-mono text-[15px] tracking-[0.08em] text-black placeholder:text-black/35 focus:outline-none sm:h-[58px] sm:text-[16px] ${
                      status === "error"
                        ? "border-red-600 focus:border-red-600"
                        : "border-black/25 focus:border-black"
                    }`}
                  />

                  {status === "error" && (
                    <p className="mt-2.5 font-mono text-[12px] text-red-600">
                      Please enter your ASR ID to continue.
                    </p>
                  )}

                  {status === "not_found" && (
                    <p className="mt-2.5 font-mono text-[12px] text-black/70">
                      {errorMsg ??
                        `No matching invitation found for ${asrId.trim().toUpperCase()}.`}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "checking"}
                    className="mt-5 inline-flex h-[52px] w-full items-center justify-center rounded-none bg-black px-8 text-[13px] font-bold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-60 sm:h-[54px]"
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
                <div className="mt-6 border-t border-black/10 pt-5">
                  <button
                    type="button"
                    onClick={() => setShowHelp((prev) => !prev)}
                    className="inline-flex items-center gap-2 font-mono text-[12px] font-medium text-black/60 transition-colors hover:text-black"
                    aria-expanded={showHelp}
                  >
                    <span className="underline underline-offset-4">
                      Where can I find my ASR ID?
                    </span>
                  </button>

                  {showHelp && (
                    <p
                      className="mt-3 text-[14px] leading-[1.6] text-black/60"
                      style={{
                        fontFamily:
                          "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                      }}
                    >
                      Your unique Ample Seller Reference (ASR) ID is printed on
                      the back of your official Ample First Seller Edition
                      invitation pamphlet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

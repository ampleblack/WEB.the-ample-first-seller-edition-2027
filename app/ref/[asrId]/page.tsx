"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AmpleWordmark } from "@/components/AmpleWordmark";
import {
  InvitationResultCard,
  type VerifiedInvitation,
} from "@/components/InvitationResultCard";
import { lookupInvitation } from "@/lib/customerApi";

function RefLookupContent() {
  const params = useParams<{ asrId: string }>();
  const router = useRouter();
  const rawParam = decodeURIComponent(params?.asrId ?? "").trim().toUpperCase();

  const [matchedInvitation, setMatchedInvitation] =
    useState<VerifiedInvitation | null>(null);
  const [loading, setLoading] = useState(Boolean(rawParam));
  const [retryId, setRetryId] = useState(rawParam);

  useEffect(() => {
    if (!rawParam) return;
    let cancelled = false;
    async function run() {
      try {
        const res = await lookupInvitation(rawParam);
        if (!cancelled) {
          setMatchedInvitation({
            asrId: rawParam,
            sellerName: res.profile.name,
            businessName: res.profile.storeName,
            avatar: res.profile.avatarUrl,
            lookupToken: res.lookupToken,
            expiresIn: res.expiresIn,
          });
        }
      } catch {
        if (!cancelled) setMatchedInvitation(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [rawParam]);

  const handleRetry = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = retryId.trim().toUpperCase();
    if (!cleaned) return;
    router.push(`/ref/${encodeURIComponent(cleaned)}`);
  };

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
              idPrefix="ref-detail-ample"
              className="h-[15px] w-auto sm:h-[17px]"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black/80 sm:text-[12px] sm:tracking-[0.14em]">
              1st
              <span className="hidden sm:inline"> Seller Edition</span>
            </span>
          </Link>

          <Link
            href="/ref"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black/55 transition-colors hover:text-black"
          >
            Check another ID
          </Link>
        </div>
      </header>

      {/* Auto-loaded Seller Profile */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 pt-6 pb-20 sm:px-8">
        <div className="w-full max-w-[520px]">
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

          {loading ? (
            <div className="p-8 text-center font-mono text-[12px] uppercase tracking-[0.14em] text-black/50">
              Checking invitation...
            </div>
          ) : matchedInvitation ? (
            <div>
              <h1
                className="text-center text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-black sm:text-[34px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Welcome back.
              </h1>
              <p
                className="mt-2 text-center text-[14.5px] text-black/60 sm:text-[15px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                We found your seller invitation for{" "}
                <span className="font-mono font-bold text-black">
                  {matchedInvitation.asrId}
                </span>
                .
              </p>

              <InvitationResultCard invitation={matchedInvitation} />
            </div>
          ) : (
            <div className="relative rounded-none border border-black/15 bg-white p-6 text-black shadow-[0_24px_70px_-28px_rgba(0,0,0,0.2)] sm:p-10">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{
                  background:
                    "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
                }}
              />

              <h1
                className="text-[26px] font-bold leading-[1.1] tracking-[-0.03em] text-black sm:text-[30px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Invitation not found.
              </h1>
              <p
                className="mt-3 text-[14.5px] leading-[1.55] text-black/60"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                We couldn&rsquo;t find a matching invitation for{" "}
                <span className="font-mono font-bold text-black">
                  {rawParam.toUpperCase()}
                </span>
                . Check the ASR ID on your pamphlet and try again.
              </p>

              <form onSubmit={handleRetry} className="mt-6 flex flex-col">
                <label
                  htmlFor="retry-asr-id"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/60"
                >
                  Ample Seller Reference
                </label>
                <input
                  id="retry-asr-id"
                  type="text"
                  value={retryId}
                  onChange={(e) => setRetryId(e.target.value.toUpperCase())}
                  placeholder="Enter your ASR ID"
                  autoComplete="off"
                  spellCheck={false}
                  className="mt-2.5 h-[52px] w-full rounded-none border border-black/25 bg-white px-4 font-mono text-[15px] tracking-[0.08em] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
                <button
                  type="submit"
                  className="mt-4 inline-flex h-[50px] w-full cursor-pointer items-center justify-center rounded-none bg-black px-8 text-[12.5px] font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-neutral-800"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  Check invitation &rarr;
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function RefLookupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen w-full items-center justify-center bg-white font-mono text-[12px] uppercase tracking-[0.14em] text-black/50">
          Loading invitation...
        </div>
      }
    >
      <RefLookupContent />
    </Suspense>
  );
}

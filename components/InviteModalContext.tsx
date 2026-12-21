"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  InvitationResultCard,
  type VerifiedInvitation,
} from "./InvitationResultCard";
import { CustomerApiError, lookupInvitation } from "@/lib/customerApi";

interface InviteModalContextValue {
  openInviteModal: () => void;
  closeInviteModal: () => void;
}

const InviteModalContext = createContext<InviteModalContextValue>({
  openInviteModal: () => {},
  closeInviteModal: () => {},
});

export function useInviteModal() {
  return useContext(InviteModalContext);
}

export function InviteModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [asrId, setAsrId] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "checking" | "error" | "found" | "not_found"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [matchedInvitation, setMatchedInvitation] =
    useState<VerifiedInvitation | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const openInviteModal = () => {
    setIsOpen(true);
    setStatus("idle");
    setMatchedInvitation(null);
  };

  const closeInviteModal = () => {
    setIsOpen(false);
    setStatus("idle");
    setMatchedInvitation(null);
  };

  // Focus input, lock scroll, and support Escape key when modal is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInviteModal();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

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
        pinConfigured: res.pinConfigured ?? false,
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
  const isPendingFound = false;

  return (
    <InviteModalContext.Provider value={{ openInviteModal, closeInviteModal }}>
      {children}

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby={isFound ? undefined : "invite-modal-title"}
          aria-label={
            isFound
              ? isPendingFound
                ? "Verification Pending"
                : "Invitation Verified"
              : undefined
          }
          onClick={closeInviteModal}
        >
          {isFound && matchedInvitation ? (
            <div
              className={`relative max-h-[90dvh] w-full max-w-[500px] overflow-y-auto rounded-none shadow-[0_32px_90px_-20px_rgba(0,0,0,0.45)] ${
                isPendingFound
                  ? "bg-blue-700 text-white"
                  : "bg-white pt-10 text-black"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeInviteModal}
                aria-label="Close modal"
                className={`absolute top-2.5 right-2.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-none transition-colors ${
                  isPendingFound
                    ? "text-white/70 hover:bg-white/10 hover:text-white"
                    : "text-black/50 hover:bg-black/5 hover:text-black"
                }`}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <InvitationResultCard invitation={matchedInvitation} />
            </div>
          ) : (
            <div
              className="relative max-h-[90dvh] w-full max-w-[500px] overflow-y-auto rounded-none border border-black/15 bg-white p-6 text-black shadow-[0_32px_90px_-20px_rgba(0,0,0,0.35)] sm:p-10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Subtle signature spectrum top hairline */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{
                  background:
                    "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
                }}
              />

              {/* Close button */}
              <button
                type="button"
                onClick={closeInviteModal}
                aria-label="Close modal"
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-none text-black/50 transition-colors hover:bg-black/5 hover:text-black"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <h2
                id="invite-modal-title"
                className="pr-8 text-[28px] font-bold leading-[1.08] tracking-[-0.03em] text-black sm:text-[32px]"
                style={{
                  fontFamily:
                    "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                }}
              >
                Your invitation awaits.
              </h2>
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

              <form onSubmit={handleSubmit} className="mt-7 flex flex-col" noValidate>
                <label
                  htmlFor="modal-asr-id-input"
                  className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/60"
                >
                  Ample Seller Reference
                </label>

                <input
                  ref={inputRef}
                  id="modal-asr-id-input"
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
                  className={`mt-2.5 h-[52px] w-full rounded-none border bg-white px-4 font-mono text-[15px] tracking-[0.08em] text-black placeholder:text-black/35 focus:outline-none ${
                    status === "error"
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
                  className="mt-5 inline-flex h-[50px] w-full items-center justify-center rounded-none bg-black px-8 text-[12.5px] font-bold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:opacity-60"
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
                  className="font-mono text-[12px] font-medium text-black/60 underline underline-offset-4 transition-colors hover:text-black"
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
      )}
    </InviteModalContext.Provider>
  );
}

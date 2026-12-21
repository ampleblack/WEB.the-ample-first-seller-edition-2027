"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CustomerApiError,
  type CustomerSellerProfile,
  resetCustomerPin,
  setCustomerPin,
  verifyCustomerPin,
} from "@/lib/customerApi";

export interface VerifiedInvitation {
  asrId: string;
  sellerName: string;
  businessName: string;
  avatar: string | null;
  lookupToken: string;
  expiresIn: number;
  pinConfigured?: boolean;
}

const PIN_LENGTH = 4;

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "S"
  );
}

export function InvitationResultCard({
  invitation,
}: {
  invitation: VerifiedInvitation;
}) {
  const [step, setStep] = useState<
    "summary" | "pin" | "forgot" | "set_pin" | "done"
  >("summary");
  const [pinConfigured, setPinConfigured] = useState(
    Boolean(invitation.pinConfigured)
  );
  const [digits, setDigits] = useState<string[]>(() =>
    Array(PIN_LENGTH).fill("")
  );
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinNotice, setPinNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const [newPinDigits, setNewPinDigits] = useState<string[]>(() =>
    Array(PIN_LENGTH).fill("")
  );
  const [newPinError, setNewPinError] = useState<string | null>(null);
  const [isSavingPin, setIsSavingPin] = useState(false);

  const [verifiedSeller, setVerifiedSeller] =
    useState<CustomerSellerProfile | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const newPinRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step !== "pin" && step !== "set_pin") return;
    const refs = step === "pin" ? inputRefs : newPinRefs;
    const focusTimer = window.setTimeout(() => {
      refs.current[0]?.focus();
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [step]);

  const handleOpenAccount = () => {
    setPinError(null);
    setPinNotice(null);
    setDigits(Array(PIN_LENGTH).fill(""));
    setStep("pin");
  };

  const handleDigitInput = (
    index: number,
    rawValue: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.MutableRefObject<Array<HTMLInputElement | null>>,
    clearErr: () => void
  ) => {
    const numeric = rawValue.replace(/\D/g, "");
    clearErr();

    if (!numeric) {
      setter((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (numeric.length > 1) {
      const chars = numeric.slice(0, PIN_LENGTH).split("");
      setter((prev) => {
        const next = [...prev];
        chars.forEach((ch, offset) => {
          if (index + offset < PIN_LENGTH) {
            next[index + offset] = ch;
          }
        });
        return next;
      });
      const focusIdx = Math.min(index + chars.length, PIN_LENGTH - 1);
      refs.current[focusIdx]?.focus();
      return;
    }

    setter((prev) => {
      const next = [...prev];
      next[index] = numeric;
      return next;
    });

    if (index < PIN_LENGTH - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    values: string[],
    refs: React.MutableRefObject<Array<HTMLInputElement | null>>
  ) => {
    if (e.key === "Backspace" && !values[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.MutableRefObject<Array<HTMLInputElement | null>>,
    clearErr: () => void
  ) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, PIN_LENGTH);
    if (!pasted) return;

    const next = Array(PIN_LENGTH).fill("");
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setter(next);
    clearErr();
    refs.current[Math.min(pasted.length, PIN_LENGTH - 1)]?.focus();
  };

  const handleVerifyPin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < PIN_LENGTH) {
      setPinError("Please enter all 4 digits to continue.");
      const firstEmpty = digits.findIndex((d) => !d);
      if (firstEmpty >= 0) inputRefs.current[firstEmpty]?.focus();
      return;
    }
    if (isVerifying) return;

    setPinError(null);
    setIsVerifying(true);
    try {
      const res = await verifyCustomerPin(invitation.lookupToken, code);
      setVerifiedSeller(res.session.seller);
      setPinConfigured(res.pinConfigured);
      if (!res.pinConfigured) {
        setNewPinDigits(Array(PIN_LENGTH).fill(""));
        setNewPinError(null);
        setStep("set_pin");
      } else {
        setStep("done");
      }
    } catch (err) {
      setPinError(
        err instanceof CustomerApiError
          ? err.message
          : "Verification failed. Please check your PIN and try again."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResetPin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = forgotIdentifier.trim();
    if (!val) {
      setForgotError("Enter your registered mobile number or email.");
      return;
    }
    if (isResetting) return;

    setForgotError(null);
    setIsResetting(true);
    try {
      await resetCustomerPin(invitation.lookupToken, val);
      setPinConfigured(false);
      setDigits(Array(PIN_LENGTH).fill(""));
      setPinError(null);
      setPinNotice(
        "PIN reset to default. Enter the last 4 digits of your ASR ID."
      );
      setStep("pin");
    } catch (err) {
      setForgotError(
        err instanceof CustomerApiError
          ? err.message
          : "Unable to verify your details."
      );
    } finally {
      setIsResetting(false);
    }
  };

  const handleSaveNewPin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = newPinDigits.join("");
    if (code.length < PIN_LENGTH) {
      setNewPinError("Enter a 4-digit PIN or skip to keep default.");
      const firstEmpty = newPinDigits.findIndex((d) => !d);
      if (firstEmpty >= 0) newPinRefs.current[firstEmpty]?.focus();
      return;
    }
    if (isSavingPin) return;

    setNewPinError(null);
    setIsSavingPin(true);
    try {
      await setCustomerPin(code);
      setPinConfigured(true);
      setStep("done");
    } catch (err) {
      setNewPinError(
        err instanceof CustomerApiError
          ? err.message
          : "Unable to save your new PIN."
      );
    } finally {
      setIsSavingPin(false);
    }
  };

  if (step === "pin") {
    return (
      <div className="relative rounded-none border border-black/20 bg-white p-6 text-black sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
            PIN Verification
          </span>
          <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
            {invitation.asrId}
          </span>
        </div>

        <form onSubmit={handleVerifyPin} className="mt-5 border-t border-black/10 pt-5">
          <h3 className="font-sans text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-black">
            Enter 4-digit PIN
          </h3>
          <p className="mt-2 font-sans text-[14.5px] leading-[1.55] text-black/65">
            {pinConfigured ? (
              <>
                Enter your 4-digit seller PIN for{" "}
                <span className="font-semibold text-black">
                  {invitation.businessName}
                </span>
                .
              </>
            ) : (
              <>
                First time signing in? Your default PIN is the{" "}
                <span className="font-semibold text-black">
                  last 4 digits of your ASR ID
                </span>
                .
              </>
            )}
          </p>

          <div
            className="mt-6 grid grid-cols-4 gap-3"
            role="group"
            aria-label="4-digit seller PIN"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="password"
                inputMode="numeric"
                autoComplete={index === 0 ? "current-password" : "off"}
                maxLength={PIN_LENGTH}
                value={digit}
                aria-label={`PIN Digit ${index + 1}`}
                onChange={(e) =>
                  handleDigitInput(
                    index,
                    e.target.value,
                    setDigits,
                    inputRefs,
                    () => setPinError(null)
                  )
                }
                onKeyDown={(e) => handleKeyDown(index, e, digits, inputRefs)}
                onPaste={(e) =>
                  handlePaste(e, setDigits, inputRefs, () => setPinError(null))
                }
                className={`h-[56px] w-full rounded-none border bg-white text-center font-sans text-[22px] font-semibold text-black transition-colors focus:outline-none sm:h-[60px] ${
                  pinError
                    ? "border-red-600 focus:border-red-600"
                    : "border-black/25 focus:border-black"
                }`}
              />
            ))}
          </div>

          {pinError && (
            <p className="mt-3 font-sans text-[13.5px] font-medium text-red-600">
              {pinError}
            </p>
          )}

          {pinNotice && !pinError && (
            <p className="mt-3 font-sans text-[13.5px] text-emerald-700">
              {pinNotice}
            </p>
          )}

          <button
            type="submit"
            disabled={isVerifying}
            className="mt-6 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none bg-black px-4 text-[14.5px] font-semibold tracking-normal text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 sm:px-6 sm:text-[15.5px]"
            style={{ fontFamily: "var(--font-inter), sans-serif" }}
          >
            <span>{isVerifying ? "Checking PIN..." : "Verify & Open Account"}</span>
            {!isVerifying && <span aria-hidden="true">&rarr;</span>}
          </button>

          {pinConfigured && (
            <div className="mt-4 flex items-center justify-end font-sans text-[13.5px]">
              <button
                type="button"
                onClick={() => {
                  setForgotIdentifier("");
                  setForgotError(null);
                  setStep("forgot");
                }}
                className="cursor-pointer font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-75"
              >
                Forgot PIN?
              </button>
            </div>
          )}
        </form>
      </div>
    );
  }

  if (step === "forgot") {
    return (
      <div className="relative rounded-none border border-black/20 bg-white p-6 text-black sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
            Reset PIN
          </span>
          <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
            {invitation.asrId}
          </span>
        </div>

        <form onSubmit={handleResetPin} className="mt-5 border-t border-black/10 pt-5">
          <h3 className="font-sans text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-black">
            Verify registered contact
          </h3>
          <p className="mt-2 font-sans text-[14.5px] leading-[1.55] text-black/65">
            Enter your registered mobile number or email to reset your PIN back to
            the last 4 digits of your ASR ID.
          </p>

          <input
            type="text"
            value={forgotIdentifier}
            onChange={(e) => {
              setForgotIdentifier(e.target.value);
              setForgotError(null);
            }}
            placeholder="Registered mobile number or email"
            className="mt-5 h-[50px] w-full rounded-none border border-black/25 bg-white px-4 font-sans text-[14.5px] text-black focus:border-black focus:outline-none"
          />

          {forgotError && (
            <p className="mt-3 font-sans text-[13.5px] font-medium text-red-600">
              {forgotError}
            </p>
          )}

          <button
            type="submit"
            disabled={isResetting}
            className="mt-5 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none bg-black px-4 text-[14.5px] font-semibold tracking-normal text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 sm:px-6 sm:text-[15.5px]"
            style={{ fontFamily: "var(--font-inter), sans-serif" }}
          >
            <span>{isResetting ? "Resetting..." : "Reset PIN to Default"}</span>
          </button>

          <div className="mt-4 flex items-center justify-end font-sans text-[13.5px]">
            <button
              type="button"
              onClick={() => setStep("pin")}
              className="cursor-pointer font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-75"
            >
              Back to PIN
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (step === "set_pin" && verifiedSeller) {
    return (
      <div
        className="relative rounded-none border border-black/20 bg-white p-6 text-black sm:p-8"
        style={{ fontFamily: "var(--font-inter), sans-serif" }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black">
            Set Personal PIN
          </span>
          <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
            {verifiedSeller.asrId}
          </span>
        </div>

        <form onSubmit={handleSaveNewPin} className="mt-5 border-t border-black/10 pt-5">
          <h3 className="text-[21px] font-bold leading-[1.2] tracking-[-0.02em] text-black">
            Set a custom 4-digit PIN
          </h3>
          <p className="mt-2 text-[14px] leading-[1.55] text-black/65">
            Replace the default ASR PIN with your own 4-digit PIN for future
            sign-ins.
          </p>

          <div
            className="mt-5 grid grid-cols-4 gap-3"
            role="group"
            aria-label="New 4-digit PIN"
          >
            {newPinDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  newPinRefs.current[index] = el;
                }}
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={PIN_LENGTH}
                value={digit}
                aria-label={`New PIN Digit ${index + 1}`}
                onChange={(e) =>
                  handleDigitInput(
                    index,
                    e.target.value,
                    setNewPinDigits,
                    newPinRefs,
                    () => setNewPinError(null)
                  )
                }
                onKeyDown={(e) =>
                  handleKeyDown(index, e, newPinDigits, newPinRefs)
                }
                onPaste={(e) =>
                  handlePaste(e, setNewPinDigits, newPinRefs, () =>
                    setNewPinError(null)
                  )
                }
                className={`h-[56px] w-full rounded-none border bg-white text-center text-[22px] font-semibold text-black transition-colors focus:outline-none sm:h-[60px] ${
                  newPinError
                    ? "border-red-600 focus:border-red-600"
                    : "border-black/25 focus:border-black"
                }`}
              />
            ))}
          </div>

          {newPinError && (
            <p className="mt-3 text-[13.5px] font-medium text-red-600">
              {newPinError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSavingPin}
            className="mt-6 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none bg-black px-4 text-[14.5px] font-semibold tracking-normal text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 sm:px-6 sm:text-[15.5px]"
          >
            <span>{isSavingPin ? "Saving PIN..." : "Save PIN & Continue"}</span>
            {!isSavingPin && <span aria-hidden="true">&rarr;</span>}
          </button>

          <button
            type="button"
            onClick={() => setStep("done")}
            className="mt-3 inline-flex h-[44px] w-full cursor-pointer items-center justify-center text-[13.5px] font-semibold text-black/65 underline underline-offset-4 hover:text-black"
          >
            Skip for now (keep last 4 digits of ASR)
          </button>
        </form>
      </div>
    );
  }

  if (step === "done" && verifiedSeller) {
    const isPending = verifiedSeller.businessStatus === "pending";
    return (
      <div
        className="relative rounded-none border border-black/20 bg-white p-6 text-black sm:p-8"
        style={{ fontFamily: "var(--font-inter), sans-serif" }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-black">
            PIN Verified
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
                isPending
                  ? "border-[#184742] bg-[#0c2926] text-[#d4f2ec]"
                  : "border-emerald-700/35 bg-emerald-50 text-emerald-800"
              }`}
            >
              {verifiedSeller.businessStatus === "pending"
                ? "Business Pending"
                : verifiedSeller.businessStatus}
            </span>
            <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.08em] text-black">
              {verifiedSeller.asrId}
            </span>
          </div>
        </div>

        {/* Welcome Profile */}
        <div className="mt-5 flex items-center gap-4 border-t border-black/10 pt-5">
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-none border border-black/15 bg-neutral-100 text-sm font-bold text-black/70">
            {verifiedSeller.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={verifiedSeller.avatarUrl}
                alt={verifiedSeller.name}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <span>{getInitials(verifiedSeller.name)}</span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-[21px] font-bold leading-[1.15] tracking-[-0.02em] text-black">
              Welcome, {verifiedSeller.name}
            </h3>
            <p className="mt-0.5 truncate text-[13.5px] font-medium text-black/70">
              {verifiedSeller.storeName} · {verifiedSeller.sellerId}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 border-t border-black/10 pt-4 text-[12.5px] text-black/65">
          <p>Email: {verifiedSeller.email}</p>
          <p>Phone: {verifiedSeller.phone}</p>
        </div>

        {isPending && (
          <div className="mt-4 border border-[#184742] bg-[#0c2926] p-3.5 text-[13px] leading-[1.5] text-[#e2f7f3]">
            Your business verification is currently{" "}
            <span className="font-semibold uppercase text-white">pending</span>. You
            can still access your workspace now to update business details,
            create categories, and prepare product drafts.
          </div>
        )}

        <Link
          href="/home"
          className="mt-6 inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-none bg-black px-4 text-[14.5px] font-semibold tracking-normal text-white transition-colors hover:bg-neutral-800 sm:px-6 sm:text-[15.5px]"
          style={{ fontFamily: "var(--font-inter), sans-serif" }}
        >
          <span>Go to My Account</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="relative rounded-none border border-black/20 bg-white p-6 text-black sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-black">
          Invitation Found
        </span>
        <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
          {invitation.asrId}
        </span>
      </div>

      {/* Seller Profile Header */}
      <div className="mt-4 flex items-center gap-4 border-t border-black/10 pt-4">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-none border border-black/15 bg-neutral-100 font-mono text-sm font-bold text-black/70">
          {invitation.avatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={invitation.avatar}
              alt={invitation.sellerName}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <span>{getInitials(invitation.sellerName)}</span>
          )}
        </div>
        <div className="min-w-0">
          <h3
            className="truncate text-[18px] font-bold leading-[1.2] tracking-[-0.02em] text-black sm:text-[20px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            {invitation.sellerName}
          </h3>
          <p
            className="mt-0.5 truncate text-[13px] font-medium text-black/65"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            {invitation.businessName}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleOpenAccount}
        className="mt-6 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none bg-black px-4 text-[14.5px] font-semibold tracking-normal text-white transition-colors hover:bg-neutral-800 sm:px-6 sm:text-[15.5px]"
        style={{ fontFamily: "var(--font-inter), sans-serif" }}
      >
        <span>Open My Seller Account</span>
        <span aria-hidden="true">&rarr;</span>
      </button>
    </div>
  );
}

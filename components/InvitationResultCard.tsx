"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export interface VerifiedInvitation {
  asrId: string;
  verificationStatus?: "verified" | "pending";
  sellerName?: string;
  businessName?: string;
  category?: string;
  location?: string;
  avatar?: string;
  maskedPhone?: string;
}

export const HARDCODED_INVITATIONS: Record<string, VerifiedInvitation> = {
  "ABC-123": {
    asrId: "ABC-123",
    verificationStatus: "verified",
    sellerName: "Ripun Basumatary",
    businessName: "Ample Black Studio",
    category: "Curated Goods & Lifestyle",
    location: "India",
    avatar: "/me/passport.png",
  },
  "ABC-321": {
    asrId: "ABC-321",
    verificationStatus: "pending",
  },
};

export function findInvitationByAsrId(
  rawInput: string
): VerifiedInvitation | null {
  const cleanedKey = rawInput
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (!cleanedKey) return null;

  for (const invitation of Object.values(HARDCODED_INVITATIONS)) {
    const candidateKey = invitation.asrId
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (candidateKey === cleanedKey) {
      return invitation;
    }
  }
  return null;
}

const OTP_LENGTH = 6;

export function InvitationResultCard({
  invitation,
}: {
  invitation: VerifiedInvitation;
}) {
  const [step, setStep] = useState<"summary" | "otp" | "done">("summary");
  const [digits, setDigits] = useState<string[]>(() =>
    Array(OTP_LENGTH).fill("")
  );
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [resentNotice, setResentNotice] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step !== "otp") return;
    const focusTimer = window.setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [step]);

  useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) return;
    const timer = window.setTimeout(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [step, resendTimer]);

  if (invitation.verificationStatus === "pending") {
    return (
      <div className="relative rounded-none bg-blue-700 p-7 text-white sm:p-10">
        {/* Pending status + ASR ID */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
            Verification Pending
          </span>
          <span className="rounded-none border border-white/35 px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.1em] text-white">
            {invitation.asrId}
          </span>
        </div>

        {/* Pending Status Message */}
        <div className="mt-6 border-t border-white/20 pt-6">
          <h3
            className="text-[24px] font-bold leading-[1.12] tracking-[-0.025em] text-white sm:text-[28px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Account Not Verified
          </h3>
          <p
            className="mt-3 text-[14.5px] leading-[1.6] text-white/85 sm:text-[15px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            This account is currently not verified and is pending review from
            the Ample side. You may contact our team, or wait a few moments.
            You will be notified through Call or WhatsApp once verified.
          </p>
        </div>

        <a
          href={`mailto:founder@ample.black?subject=${encodeURIComponent(
            `Verification Pending - ${invitation.asrId}`
          )}`}
          className="mt-7 inline-flex h-[52px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-none bg-white px-4 text-[14.5px] font-semibold tracking-normal text-blue-700 transition-colors hover:bg-blue-50 sm:px-6 sm:text-[15.5px]"
          style={{ fontFamily: "var(--font-inter), sans-serif" }}
        >
          <span>Contact Ample Team</span>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </div>
    );
  }

  const handleOpenAccount = () => {
    setDigits(Array(OTP_LENGTH).fill(""));
    setOtpError(null);
    setResentNotice(false);
    setResendTimer(30);
    setStep("otp");
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const numeric = rawValue.replace(/\D/g, "");
    setOtpError(null);

    if (!numeric) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-digit paste or fast typing
    if (numeric.length > 1) {
      const chars = numeric.slice(0, OTP_LENGTH).split("");
      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((ch, offset) => {
          if (index + offset < OTP_LENGTH) {
            next[index + offset] = ch;
          }
        });
        return next;
      });
      const focusIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = numeric;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    setOtpError(null);
    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleVerifyOtp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < OTP_LENGTH) {
      setOtpError("Please enter all 6 digits to continue.");
      const firstEmpty = digits.findIndex((d) => !d);
      if (firstEmpty >= 0) inputRefs.current[firstEmpty]?.focus();
      return;
    }

    setOtpError(null);
    setIsVerifying(true);
    window.setTimeout(() => {
      setIsVerifying(false);
      setStep("done");
    }, 400);
  };

  const handleResend = () => {
    setDigits(Array(OTP_LENGTH).fill(""));
    setOtpError(null);
    setResendTimer(30);
    setResentNotice(true);
    inputRefs.current[0]?.focus();
  };

  if (step === "otp") {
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
            OTP Verification
          </span>
          <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
            {invitation.asrId}
          </span>
        </div>

        <form onSubmit={handleVerifyOtp} className="mt-5 border-t border-black/10 pt-5">
          <h3 className="font-sans text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-black">
            Enter 6-digit code
          </h3>
          <p className="mt-2 font-sans text-[14.5px] leading-[1.55] text-black/65">
            We sent a 6-digit OTP to{" "}
            {invitation.maskedPhone ? (
              <span className="font-semibold text-black">
                {invitation.maskedPhone}
              </span>
            ) : (
              "your registered mobile number"
            )}
            .
          </p>

          <div
            className="mt-6 grid grid-cols-6 gap-2 sm:gap-2.5"
            role="group"
            aria-label="6-digit OTP code"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={OTP_LENGTH}
                value={digit}
                aria-label={`Digit ${index + 1}`}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className={`h-[54px] w-full rounded-none border bg-white text-center font-sans text-[21px] font-semibold text-black transition-colors focus:outline-none sm:h-[58px] sm:text-[22px] ${
                  otpError
                    ? "border-red-600 focus:border-red-600"
                    : "border-black/25 focus:border-black"
                }`}
              />
            ))}
          </div>

          {otpError && (
            <p className="mt-3 font-sans text-[13.5px] font-medium text-red-600">
              {otpError}
            </p>
          )}

          {resentNotice && !otpError && (
            <p className="mt-3 font-sans text-[13.5px] text-black/65">
              A new 6-digit code has been sent to your registered mobile number.
            </p>
          )}

          <button
            type="submit"
            disabled={isVerifying}
            className="mt-6 inline-flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none bg-black px-4 text-[14.5px] font-semibold tracking-normal text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 sm:px-6 sm:text-[15.5px]"
            style={{ fontFamily: "var(--font-inter), sans-serif" }}
          >
            <span>{isVerifying ? "Checking code..." : "Verify & Open Account"}</span>
            {!isVerifying && <span aria-hidden="true">&rarr;</span>}
          </button>

          <div className="mt-5 flex items-center justify-between gap-4 font-sans text-[13.5px]">
            <button
              type="button"
              onClick={() => {
                setOtpError(null);
                setStep("summary");
              }}
              className="cursor-pointer font-medium text-black/60 transition-colors hover:text-black"
            >
              &larr; Back
            </button>

            {resendTimer > 0 ? (
              <span className="text-black/50">
                Resend code in {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="cursor-pointer font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-75"
              >
                Resend code
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }

  if (step === "done") {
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
            OTP Verified
          </span>
          <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
            {invitation.asrId}
          </span>
        </div>

        <div className="mt-5 border-t border-black/10 pt-5">
          <h3 className="font-sans text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-black">
            Welcome, {invitation.sellerName ?? "Seller"}
          </h3>
          <p className="mt-2 font-sans text-[14.5px] leading-[1.55] text-black/65">
            Your mobile number has been verified. Your seller account is ready.
          </p>
        </div>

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
      {/* Subtle signature spectrum top hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
        }}
      />

      {/* Verified badge + ASR ID */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-black">
          Invitation Verified
        </span>
        <span className="border border-black/20 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-[0.1em] text-black">
          {invitation.asrId}
        </span>
      </div>

      {/* Seller Profile Header */}
      <div className="mt-4 flex items-center gap-4 border-t border-black/10 pt-4">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-none border border-black/15 bg-neutral-100">
          {invitation.avatar && (
            <Image
              src={invitation.avatar}
              alt={invitation.sellerName ?? invitation.asrId}
              fill
              sizes="56px"
              className="object-cover object-top"
            />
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
            className="mt-0.5 text-[13px] font-medium text-black/65"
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

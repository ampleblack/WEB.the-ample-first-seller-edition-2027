"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  MapPinIcon as MapPin,
  ShieldCheckIcon as ShieldCheck,
} from "./Icons";
import {
  CustomerApiError,
  type CustomerBusinessData,
  getCustomerBusiness,
} from "@/lib/customerApi";

export function MyBusinessSection() {
  const [data, setData] = useState<CustomerBusinessData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBusiness = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const b = await getCustomerBusiness();
      setData(b);
    } catch (err) {
      setError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to load business profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBusiness();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadBusiness]);

  if (loading && !data) {
    return (
      <div className="border border-[#E3E1DA] bg-white p-8 text-center text-sm text-[#5A5D65]">
        Loading business profile...
      </div>
    );
  }

  const fieldClass =
    "mt-1.5 flex min-h-[44px] w-full items-center border border-black/15 bg-neutral-50 px-3.5 py-2.5 text-[14.5px] text-black/85";

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E3E1DA] bg-white p-6 sm:p-8">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 border border-[#D6DDD8] bg-[#ECEFEA] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#2C3E35]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {data?.status ?? "pending"}
            </span>
            <span className="font-mono text-[11px] text-[#5A5D65]">
              ASR ID: {data?.asrId ?? "—"}
            </span>
          </div>
          <h1 className="mt-2 text-[24px] font-bold tracking-tight text-[#111315] sm:text-[28px]">
            My Business
          </h1>
          <p className="mt-1 text-[14px] text-[#5A5D65]">
            Verified business, location, operating hours, and pickup details on file.
          </p>
        </div>
      </div>

      {error && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Core Business & Contact Info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 border border-black/15 bg-white p-6 sm:p-7">
          <h2 className="font-sans text-[17px] font-bold text-black">
            Business &amp; Owner Details
          </h2>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Business name
            </span>
            <div className={fieldClass}>{data?.businessName || "—"}</div>
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Owner name
            </span>
            <div className={fieldClass}>{data?.ownerName || "—"}</div>
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Business category
            </span>
            <div className={fieldClass}>{data?.businessCategory || "—"}</div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-[13px] font-semibold text-black/75">
                Contact phone
              </span>
              <div className={fieldClass}>{data?.contactPhone || "—"}</div>
            </div>
            <div>
              <span className="block text-[13px] font-semibold text-black/75">
                Contact email
              </span>
              <div className={`${fieldClass} truncate`}>
                {data?.contactEmail || "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Store Address, Geolocation, Operating Hours & Pickup */}
        <div className="space-y-4 border border-black/15 bg-white p-6 sm:p-7">
          <h2 className="font-sans text-[17px] font-bold text-black">
            Location, Hours &amp; Pickup
          </h2>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Store address
            </span>
            <div className={fieldClass}>{data?.storeAddress || "—"}</div>
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Geolocation coordinates
            </span>
            <div className="mt-1.5 flex w-full min-w-0 items-center gap-2">
              <div className="flex h-[44px] min-w-0 flex-1 items-center border border-black/15 bg-neutral-50 px-3.5 font-mono text-[13.5px] text-black/85">
                {data?.coordinates
                  ? `${data.coordinates.latitude}, ${data.coordinates.longitude}`
                  : "Not pinned"}
              </div>
              <span className="inline-flex h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-black/15 bg-neutral-50 px-3 text-[13px] text-black/70">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{data?.coordinates ? "Pinned" : "Unpinned"}</span>
              </span>
            </div>
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Operating hours
            </span>
            <div className={fieldClass}>{data?.operatingHours || "—"}</div>
          </div>

          <div>
            <span className="block text-[13px] font-semibold text-black/75">
              Pickup information
            </span>
            <div className={fieldClass}>{data?.pickupInformation || "—"}</div>
          </div>
        </div>
      </div>

      {/* Read-only Contact Notice */}
      <div className="flex flex-col gap-3 border border-black/15 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <span className="font-sans text-[13.5px] text-black/70">
          Business details are locked. To request any change, contact Ample via
          call or email.
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="tel:+919876543210"
            className="inline-flex h-[44px] items-center justify-center border border-[#2C3E35] bg-white px-5 text-[14px] font-semibold text-[#2C3E35] transition-colors hover:bg-[#ECEFEA]"
          >
            Call Ample
          </a>
          <a
            href={`mailto:founder@ample.black?subject=${encodeURIComponent(
              `Business Update Request - ASR ${data?.asrId ?? ""}`
            )}`}
            className="inline-flex h-[44px] items-center justify-center bg-[#2C3E35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#202E27]"
          >
            Email Ample
          </a>
        </div>
      </div>
    </div>
  );
}

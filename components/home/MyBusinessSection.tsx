"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  CheckIcon as CheckCircle2,
  FileTextIcon as FileText,
  MapPinIcon as MapPin,
  ShieldCheckIcon as ShieldCheck,
  UploadIcon as Upload,
} from "./Icons";
import type { BusinessProfile } from "./types";

interface MyBusinessSectionProps {
  business: BusinessProfile;
  onUpdateBusiness: (updated: BusinessProfile) => void;
}

export function MyBusinessSection({
  business,
  onUpdateBusiness,
}: MyBusinessSectionProps) {
  const [draft, setDraft] = useState<BusinessProfile>(business);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onUpdateBusiness(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleStorePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraft((prev) => ({
          ...prev,
          storePhotos: [...prev.storePhotos, reader.result as string],
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E3E1DA] bg-white p-6 sm:p-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 border border-[#D6DDD8] bg-[#ECEFEA] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#2C3E35]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {draft.verificationStatus}
            </span>
            <span className="font-mono text-[11px] text-[#5A5D65]">
              ASR ID: ABC-123
            </span>
          </div>
          <h1 className="mt-2 text-[24px] font-bold tracking-tight text-[#111315] sm:text-[28px]">
            My Business
          </h1>
          <p className="mt-1 text-[14px] text-[#5A5D65]">
            Manage your store profile, pickup details, photographs, and
            verification documents.
          </p>
        </div>
      </div>

      {/* Core Business & Contact Info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 border border-black/15 bg-white p-6 sm:p-7">
          <h2 className="font-sans text-[17px] font-bold text-black">
            Business &amp; Owner Details
          </h2>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Business name
            </label>
            <input
              type="text"
              value={draft.businessName}
              onChange={(e) =>
                setDraft({ ...draft, businessName: e.target.value })
              }
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Owner name
            </label>
            <input
              type="text"
              value={draft.ownerName}
              onChange={(e) =>
                setDraft({ ...draft, ownerName: e.target.value })
              }
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Business category
            </label>
            <input
              type="text"
              value={draft.businessCategory}
              onChange={(e) =>
                setDraft({ ...draft, businessCategory: e.target.value })
              }
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] font-semibold text-black/75">
                Contact phone
              </label>
              <input
                type="text"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black/75">
                Contact email
              </label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Store Address, Geolocation, Operating Hours & Pickup */}
        <div className="space-y-4 border border-black/15 bg-white p-6 sm:p-7">
          <h2 className="font-sans text-[17px] font-bold text-black">
            Location, Hours &amp; Pickup
          </h2>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Store address
            </label>
            <textarea
              rows={2}
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="mt-1.5 w-full rounded-none border border-black/25 p-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Geolocation coordinates
            </label>
            <div className="mt-1.5 flex w-full min-w-0 items-center gap-2">
              <input
                type="text"
                value={draft.geolocation}
                onChange={(e) =>
                  setDraft({ ...draft, geolocation: e.target.value })
                }
                className="h-[46px] min-w-0 flex-1 rounded-none border border-black/25 px-3 text-[13.5px] text-black focus:border-black focus:outline-none sm:px-3.5"
              />
              <span className="inline-flex h-[46px] shrink-0 items-center gap-1.5 whitespace-nowrap border border-black/15 bg-neutral-50 px-3 text-[13px] text-black/70">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Pinned</span>
              </span>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Operating hours
            </label>
            <input
              type="text"
              value={draft.operatingHours}
              onChange={(e) =>
                setDraft({ ...draft, operatingHours: e.target.value })
              }
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Pickup information
            </label>
            <input
              type="text"
              value={draft.pickupInstructions}
              onChange={(e) =>
                setDraft({ ...draft, pickupInstructions: e.target.value })
              }
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black focus:border-black focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Store Photographs & Business Documents */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Store Photographs */}
        <div className="border border-black/15 bg-white p-6 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-sans text-[17px] font-bold text-black">
              Store Photographs
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-1.5 border border-black/25 px-3 py-1.5 text-[13px] font-semibold text-black transition-colors hover:border-black">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleStorePhotoUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {draft.storePhotos.map((src, i) => (
              <div
                key={i}
                className="relative aspect-[4/3] overflow-hidden border border-black/15 bg-neutral-100"
              >
                <Image
                  src={src}
                  alt={`Store photograph ${i + 1}`}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Business Documents */}
        <div className="border border-black/15 bg-white p-6 sm:p-7">
          <h2 className="font-sans text-[17px] font-bold text-black">
            Business Documents
          </h2>
          <div className="mt-4 divide-y divide-black/10">
            {draft.documents.map((doc) => (
              <div
                key={doc.name}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText
                    className="h-4.5 w-4.5 shrink-0 text-black/60"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-black">
                      {doc.name}
                    </p>
                    <p className="font-mono text-[11px] text-black/50">
                      {doc.type}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 border border-black/15 bg-neutral-50 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase text-black/80">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save Action */}
      <div className="flex flex-col gap-3 border border-black/15 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <span className="font-sans text-[13.5px] text-black/60">
          {savedNotice
            ? "Business details saved."
            : "Changes apply to your Ample Store pickup & verification profile."}
        </span>
        <button
          type="submit"
          className="inline-flex h-[48px] w-full cursor-pointer items-center justify-center bg-[#2C3E35] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#202E27] sm:w-auto"
        >
          Save Changes
        </button>
      </div>
    </form>
  );
}

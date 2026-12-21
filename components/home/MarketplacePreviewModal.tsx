"use client";

import React, { useMemo, useState } from "react";
import { PackageIcon as Package, XIcon as X } from "./Icons";
import type { CustomerProductPhoto } from "@/lib/customerApi";

export interface MarketplacePreviewData {
  name: string;
  brand?: string | null;
  categories: string[];
  modelNumber?: string | null;
  variant?: string | null;
  barcode?: string | null;
  mrpRupees?: number | null;
  sellingPriceRupees?: number | null;
  quantity?: number | null;
  netWeight?: string | null;
  packedWeightGrams?: number | null;
  packedWeightUnknown?: boolean;
  dimensions?: string | null;
  expiryMonth?: string | null;
  warranty?: string | null;
  additionalInfo?: string | null;
  photos: CustomerProductPhoto[];
  statusLabel?: string;
}

const SLOT_ORDER: CustomerProductPhoto["slot"][] = [
  "front",
  "side",
  "back",
  "packaging",
  "information_label",
  "mrp_label",
  "barcode",
];

const SLOT_LABELS: Record<CustomerProductPhoto["slot"], string> = {
  front: "Front",
  back: "Back",
  side: "Side",
  packaging: "Packaging",
  information_label: "Info Label",
  barcode: "Barcode",
  mrp_label: "MRP Label",
};

function sortPhotos(photos: CustomerProductPhoto[]): CustomerProductPhoto[] {
  return [...photos].sort((a, b) => {
    const ai = SLOT_ORDER.indexOf(a.slot);
    const bi = SLOT_ORDER.indexOf(b.slot);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });
}

function formatINR(value: number): string {
  return value.toLocaleString("en-IN", {
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
  });
}

export function MarketplaceListingCard({
  data,
  onOpenFullPreview,
}: {
  data: MarketplacePreviewData;
  onOpenFullPreview?: () => void;
}) {
  const orderedPhotos = useMemo(() => sortPhotos(data.photos), [data.photos]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = orderedPhotos[selectedIdx] ? selectedIdx : 0;
  const activePhoto = orderedPhotos[safeIdx];

  const selling =
    data.sellingPriceRupees != null && Number.isFinite(data.sellingPriceRupees) && data.sellingPriceRupees > 0
      ? data.sellingPriceRupees
      : null;
  const mrp =
    data.mrpRupees != null && Number.isFinite(data.mrpRupees) && data.mrpRupees > 0
      ? data.mrpRupees
      : null;
  const discountPct =
    selling !== null && mrp !== null && mrp > selling
      ? Math.round(((mrp - selling) / mrp) * 100)
      : null;

  const qty = data.quantity != null && Number.isFinite(data.quantity) ? data.quantity : null;
  const inStock = qty === null || qty > 0;

  return (
    <div className="border border-black/15 bg-white text-[#111315]">
      <div className="relative aspect-square w-full overflow-hidden border-b border-black/10 bg-white">
        {activePhoto ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={activePhoto.url}
            alt={data.name || "Product preview"}
            className="h-full w-full object-contain p-4"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-50 text-black/35">
            <Package className="h-10 w-10" aria-hidden="true" />
            <span className="text-[12px] font-medium">Upload photos to preview</span>
          </div>
        )}

        {discountPct !== null && discountPct > 0 && (
          <span className="absolute top-3 left-3 bg-[#2C3E35] px-2 py-0.5 text-[11px] font-semibold text-white">
            {discountPct}% OFF
          </span>
        )}
        {!inStock && (
          <span className="absolute top-3 right-3 bg-red-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            Out of stock
          </span>
        )}
      </div>

      {orderedPhotos.length > 1 && (
        <div className="flex gap-1.5 overflow-x-auto border-b border-black/10 bg-neutral-50/60 px-3 py-2">
          {orderedPhotos.map((ph, idx) => (
            <button
              key={ph.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`h-11 w-11 shrink-0 cursor-pointer overflow-hidden border bg-white ${
                idx === safeIdx ? "border-black" : "border-black/15 opacity-70 hover:opacity-100"
              }`}
              title={SLOT_LABELS[ph.slot]}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={ph.url}
                alt={SLOT_LABELS[ph.slot]}
                className="h-full w-full object-contain p-0.5"
              />
            </button>
          ))}
        </div>
      )}

      <div className="space-y-1.5 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.06em] text-black/50">
          <span className="truncate">
            {data.brand || data.categories[0] || "Ample Marketplace"}
          </span>
          {data.variant && (
            <span className="shrink-0 truncate normal-case tracking-normal text-black/60">
              {data.variant}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-snug text-[#111315]">
          {data.name.trim() || "Untitled Product"}
        </h3>

        <div className="flex flex-wrap items-baseline gap-2 pt-1">
          <span className="text-[18px] font-bold text-[#111315]">
            {selling !== null ? `₹${formatINR(selling)}` : "₹—"}
          </span>
          {mrp !== null && selling !== null && mrp > selling && (
            <>
              <span className="text-[12.5px] text-black/45 line-through">
                ₹{formatINR(mrp)}
              </span>
              {discountPct !== null && (
                <span className="text-[12px] font-semibold text-emerald-700">
                  Save ₹{formatINR(mrp - selling)}
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between pt-1 text-[12px]">
          <span
            className={
              qty === null
                ? "text-black/45"
                : qty === 0
                  ? "font-medium text-red-600"
                  : qty <= 5
                    ? "font-medium text-amber-700"
                    : "font-medium text-emerald-700"
            }
          >
            {qty === null
              ? "Stock not set"
              : qty === 0
                ? "Currently out of stock"
                : qty <= 5
                  ? `Only ${qty} left in stock`
                  : `In stock (${qty} available)`}
          </span>
          {data.warranty && (
            <span className="truncate text-black/55">{data.warranty}</span>
          )}
        </div>

        {onOpenFullPreview && (
          <button
            type="button"
            onClick={onOpenFullPreview}
            className="mt-3 h-[38px] w-full cursor-pointer border border-black/25 bg-white text-[12.5px] font-semibold text-black transition-colors hover:border-black hover:bg-neutral-50"
          >
            Open Full Marketplace Page Preview
          </button>
        )}
      </div>
    </div>
  );
}

export function MarketplacePreviewModal({
  data,
  onClose,
}: {
  data: MarketplacePreviewData;
  onClose: () => void;
}) {
  const orderedPhotos = useMemo(() => sortPhotos(data.photos), [data.photos]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"page" | "card">("page");

  const safeIdx = orderedPhotos[selectedIdx] ? selectedIdx : 0;
  const activePhoto = orderedPhotos[safeIdx];

  const selling =
    data.sellingPriceRupees != null && Number.isFinite(data.sellingPriceRupees) && data.sellingPriceRupees > 0
      ? data.sellingPriceRupees
      : null;
  const mrp =
    data.mrpRupees != null && Number.isFinite(data.mrpRupees) && data.mrpRupees > 0
      ? data.mrpRupees
      : null;
  const discountPct =
    selling !== null && mrp !== null && mrp > selling
      ? Math.round(((mrp - selling) / mrp) * 100)
      : null;
  const qty = data.quantity != null && Number.isFinite(data.quantity) ? data.quantity : null;

  const specs: Array<[string, string]> = [
    ...(data.brand ? [["Brand", data.brand] as [string, string]] : []),
    ...(data.modelNumber ? [["Model Number", data.modelNumber] as [string, string]] : []),
    ...(data.variant ? [["Variant", data.variant] as [string, string]] : []),
    ...(data.barcode ? [["Barcode (EAN / UPC)", data.barcode] as [string, string]] : []),
    ...(data.netWeight ? [["Net Weight / Volume", data.netWeight] as [string, string]] : []),
    ...(data.packedWeightUnknown
      ? [["Packed Weight", "To be verified by Ample"] as [string, string]]
      : data.packedWeightGrams
        ? [["Packed Weight", `${data.packedWeightGrams} g`] as [string, string]]
        : []),
    ...(data.dimensions ? [["Dimensions (L × W × H)", `${data.dimensions} cm`] as [string, string]] : []),
    ...(data.expiryMonth ? [["Expiry Month", data.expiryMonth] as [string, string]] : []),
    ...(data.warranty ? [["Warranty", data.warranty] as [string, string]] : []),
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Marketplace Product Preview"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden border border-[#E3E1DA] bg-white text-[#111315] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#FAF9F6] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="bg-[#2C3E35] px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-white">
              Live Marketplace Preview
            </span>
            {data.statusLabel && (
              <span className="text-[12px] font-medium text-black/55">
                {data.statusLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex border border-black/15 bg-white">
              <button
                type="button"
                onClick={() => setViewMode("page")}
                className={`cursor-pointer px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  viewMode === "page" ? "bg-black text-white" : "text-black/70 hover:text-black"
                }`}
              >
                Product Page
              </button>
              <button
                type="button"
                onClick={() => setViewMode("card")}
                className={`cursor-pointer px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  viewMode === "card" ? "bg-black text-white" : "text-black/70 hover:text-black"
                }`}
              >
                Listing Card
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-black/15 bg-white text-black/60 hover:border-black hover:text-black"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-5 sm:p-8">
          {viewMode === "card" ? (
            <div className="mx-auto max-w-xs">
              <p className="mb-3 text-center text-[12px] text-black/50">
                How this product appears in search &amp; category grids
              </p>
              <MarketplaceListingCard data={data} />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
              {/* Left: Gallery */}
              <div className="space-y-3 md:col-span-6">
                <div className="relative aspect-square w-full overflow-hidden border border-black/12 bg-white">
                  {activePhoto ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={activePhoto.url}
                      alt={data.name || "Product image"}
                      className="h-full w-full object-contain p-5"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-50 text-black/35">
                      <Package className="h-12 w-12" aria-hidden="true" />
                      <span className="text-[13px] font-medium">
                        No photographs uploaded yet
                      </span>
                    </div>
                  )}
                  {activePhoto && (
                    <span className="absolute bottom-3 left-3 bg-black/75 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.06em] text-white">
                      {SLOT_LABELS[activePhoto.slot]} · {safeIdx + 1}/{orderedPhotos.length}
                    </span>
                  )}
                </div>

                {orderedPhotos.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                    {orderedPhotos.map((ph, idx) => (
                      <button
                        key={ph.id}
                        type="button"
                        onClick={() => setSelectedIdx(idx)}
                        className={`group relative aspect-square cursor-pointer overflow-hidden border bg-white ${
                          idx === safeIdx
                            ? "border-black ring-1 ring-black"
                            : "border-black/15 opacity-75 hover:opacity-100"
                        }`}
                        title={SLOT_LABELS[ph.slot]}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ph.url}
                          alt={SLOT_LABELS[ph.slot]}
                          className="h-full w-full object-contain p-1"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Product Details */}
              <div className="space-y-5 md:col-span-6">
                <div>
                  <p className="text-[12px] text-black/50">
                    Ample Marketplace
                    {data.categories.length > 0
                      ? ` / ${data.categories.join(" · ")}`
                      : ""}
                  </p>
                  {data.brand && (
                    <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#2C3E35]">
                      {data.brand}
                    </p>
                  )}
                  <h1 className="mt-1 text-[22px] font-bold leading-tight tracking-tight text-[#111315] sm:text-[26px]">
                    {data.name.trim() || "Untitled Product"}
                  </h1>
                </div>

                {/* Price Block */}
                <div className="border-y border-black/10 py-4">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-[28px] font-bold tracking-tight text-[#111315]">
                      {selling !== null ? `₹${formatINR(selling)}` : "₹—"}
                    </span>
                    {mrp !== null && selling !== null && mrp > selling && (
                      <>
                        <span className="text-[15px] text-black/45 line-through">
                          MRP ₹{formatINR(mrp)}
                        </span>
                        {discountPct !== null && (
                          <span className="bg-emerald-50 px-2 py-0.5 text-[12px] font-semibold text-emerald-800">
                            {discountPct}% off
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-[12px] text-black/55">
                    Inclusive of all taxes · Preview only (customer checkout disabled)
                  </p>
                </div>

                {/* Variant & Availability */}
                <div className="flex flex-wrap items-center gap-3 text-[13px]">
                  {data.variant && (
                    <span className="border border-black/20 bg-neutral-50 px-3 py-1.5 font-medium text-black">
                      Variant: {data.variant}
                    </span>
                  )}
                  <span
                    className={`px-3 py-1.5 font-semibold ${
                      qty === null
                        ? "bg-neutral-100 text-black/60"
                        : qty === 0
                          ? "bg-red-50 text-red-700"
                          : qty <= 5
                            ? "bg-amber-50 text-amber-800"
                            : "bg-emerald-50 text-emerald-800"
                    }`}
                  >
                    {qty === null
                      ? "Stock not set"
                      : qty === 0
                        ? "Out of stock"
                        : qty <= 5
                          ? `Only ${qty} left`
                          : `In stock (${qty} units)`}
                  </span>
                </div>

                {/* Simulated CTA */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex h-[46px] items-center justify-center bg-[#2C3E35] text-[14px] font-semibold text-white">
                    Add to Bag
                  </div>
                  <div className="flex h-[46px] items-center justify-center border border-black bg-white text-[14px] font-semibold text-black">
                    Buy Now
                  </div>
                </div>

                {/* Additional Info / Description */}
                {data.additionalInfo && (
                  <div className="space-y-1.5 pt-1">
                    <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-black/55">
                      Product Details
                    </h2>
                    <p className="text-[13.5px] leading-relaxed text-black/80">
                      {data.additionalInfo}
                    </p>
                  </div>
                )}

                {/* Specifications Table */}
                {specs.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-black/55">
                      Specifications
                    </h2>
                    <div className="divide-y divide-black/10 border border-black/12">
                      {specs.map(([label, val]) => (
                        <div
                          key={label}
                          className="grid grid-cols-5 gap-3 px-3.5 py-2.5 text-[13px]"
                        >
                          <span className="col-span-2 font-medium text-black/55">
                            {label}
                          </span>
                          <span className="col-span-3 font-medium text-[#111315] break-words">
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { CameraCaptureModal } from "./CameraCaptureModal";
import {
  ArrowLeftIcon as ArrowLeft,
  CameraIcon as Camera,
  CheckIcon as Check,
  ImagePlusIcon as ImagePlus,
  LayersIcon as Layers,
  XIcon as X,
} from "./Icons";
import {
  CENTRALISED_BARCODE_DIRECTORY,
  type CaptureSlotKey,
  type SellerCategory,
  type SellerProduct,
} from "./types";

interface AddProductFlowProps {
  categories: SellerCategory[];
  initialDraft?: SellerProduct | null;
  onCancel: () => void;
  onSaveProduct: (product: SellerProduct, mode: "draft" | "submit") => void;
}

const CAPTURE_SLOTS: {
  key: CaptureSlotKey;
  label: string;
  note: string;
}[] = [
  { key: "front", label: "Front photograph", note: "Main face of product" },
  { key: "back", label: "Back photograph", note: "Back details" },
  { key: "side", label: "Side photographs", note: "If required" },
  { key: "packaging", label: "Packaging photograph", note: "Box or seal" },
  {
    key: "infoLabel",
    label: "Product information label",
    note: "Specs or ingredients",
  },
  {
    key: "barcode",
    label: "Barcode scan or photograph",
    note: "EAN / UPC label",
  },
  { key: "mrpLabel", label: "MRP label photograph", note: "Printed price tag" },
];

const MAX_PHOTOS_PER_SLOT = 5;

function normalizePhotos(
  raw?: Partial<Record<CaptureSlotKey, string[] | string>>
): Partial<Record<CaptureSlotKey, string[]>> {
  if (!raw) return {};
  const out: Partial<Record<CaptureSlotKey, string[]>> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!v) continue;
    out[k as CaptureSlotKey] = Array.isArray(v) ? v : [v];
  }
  return out;
}

export function AddProductFlow({
  categories,
  initialDraft,
  onCancel,
  onSaveProduct,
}: AddProductFlowProps) {
  const [name, setName] = useState(initialDraft?.name ?? "");
  const [categoryIds, setCategoryIds] = useState<string[]>(() => {
    if (initialDraft?.categoryIds && initialDraft.categoryIds.length > 0) {
      return initialDraft.categoryIds;
    }
    if (initialDraft?.categoryId) {
      return [initialDraft.categoryId];
    }
    return categories[0]?.id ? [categories[0].id] : [];
  });
  const [brand, setBrand] = useState(initialDraft?.brand ?? "");
  const [barcode, setBarcode] = useState(initialDraft?.barcode ?? "");
  const [modelNumber, setModelNumber] = useState(
    initialDraft?.modelNumber ?? ""
  );
  const [mrp, setMrp] = useState(initialDraft?.mrp ?? "");
  const [sellingPrice, setSellingPrice] = useState(
    initialDraft?.sellingPrice ?? ""
  );
  const [quantity, setQuantity] = useState(initialDraft?.quantity ?? "");
  const [netWeight, setNetWeight] = useState(initialDraft?.netWeight ?? "");
  const [packedWeight, setPackedWeight] = useState(
    initialDraft?.packedWeight ?? ""
  );
  const [packedWeightUnknown, setPackedWeightUnknown] = useState(
    initialDraft?.packedWeightUnknown ?? false
  );
  const [dimensions, setDimensions] = useState(initialDraft?.dimensions ?? "");
  const [variant, setVariant] = useState(initialDraft?.variant ?? "");
  const [expiryDate, setExpiryDate] = useState(initialDraft?.expiryDate ?? "");
  const [warranty, setWarranty] = useState(initialDraft?.warranty ?? "");
  const [additionalInfo, setAdditionalInfo] = useState(
    initialDraft?.additionalInfo ?? ""
  );
  const [photos, setPhotos] = useState<Partial<Record<CaptureSlotKey, string[]>>>(
    () =>
      normalizePhotos(
        initialDraft?.photos as
          | Partial<Record<CaptureSlotKey, string[] | string>>
          | undefined
      )
  );
  const [activeCameraSlot, setActiveCameraSlot] =
    useState<CaptureSlotKey | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const centralisedMatch = useMemo(() => {
    const clean = barcode.trim();
    if (!clean) return null;
    return CENTRALISED_BARCODE_DIRECTORY[clean] ?? null;
  }, [barcode]);

  const appendPhoto = (slot: CaptureSlotKey, dataUrl: string) => {
    setPhotos((prev) => {
      const current = prev[slot] ?? [];
      if (current.length >= MAX_PHOTOS_PER_SLOT) return prev;
      return {
        ...prev,
        [slot]: [...current, dataUrl],
      };
    });
  };

  const handleGallerySelect = (
    slot: CaptureSlotKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const existingCount = (photos[slot] ?? []).length;
    const remaining = Math.max(0, MAX_PHOTOS_PER_SLOT - existingCount);
    const files = Array.from(e.target.files ?? []).slice(0, remaining);
    if (files.length === 0) {
      e.target.value = "";
      return;
    }

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          appendPhoto(slot, reader.result);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const removePhoto = (slot: CaptureSlotKey, index: number) => {
    setPhotos((prev) => {
      const list = prev[slot] ?? [];
      const updated = list.filter((_, i) => i !== index);
      const next = { ...prev };
      if (updated.length === 0) {
        delete next[slot];
      } else {
        next[slot] = updated;
      }
      return next;
    });
  };

  const toggleCategory = (catId: string) => {
    setCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const buildProduct = (mode: "draft" | "submit"): SellerProduct => ({
    id: initialDraft?.id ?? `prod-${Date.now()}`,
    name: name.trim() || "Untitled Product",
    categoryIds,
    brand: brand.trim() || (centralisedMatch?.brand ?? ""),
    barcode: barcode.trim(),
    modelNumber: modelNumber.trim(),
    mrp: mrp.trim(),
    sellingPrice: sellingPrice.trim(),
    quantity: quantity.trim(),
    netWeight: netWeight.trim(),
    packedWeight: packedWeightUnknown ? "" : packedWeight.trim(),
    packedWeightUnknown,
    dimensions: dimensions.trim(),
    variant: variant.trim(),
    expiryDate: expiryDate.trim(),
    warranty: warranty.trim(),
    additionalInfo: additionalInfo.trim(),
    photos,
    status: mode === "draft" ? "Draft" : "Submitted",
    centralisedProfile: centralisedMatch
      ? {
          officialTitle: centralisedMatch.officialTitle,
          otherSellersCount: centralisedMatch.otherSellersCount,
        }
      : undefined,
    updatedAt: "Just now",
  });

  const handleSubmit = (mode: "draft" | "submit") => {
    if (mode === "submit") {
      if (!name.trim()) {
        setFormError("Product name is required to submit to Ample.");
        return;
      }
      if (categoryIds.length === 0) {
        setFormError("Please choose at least one category.");
        return;
      }
      if (!sellingPrice.trim() || Number(sellingPrice) <= 0) {
        setFormError("Please enter a valid selling price.");
        return;
      }
      if (!quantity.trim() || Number(quantity) < 0) {
        setFormError("Please enter the available quantity.");
        return;
      }
      if (!packedWeightUnknown && !packedWeight.trim()) {
        setFormError(
          "Enter packed weight or tick 'Mark packed weight as unknown'."
        );
        return;
      }
    }

    setFormError(null);
    onSaveProduct(buildProduct(mode), mode);
  };

  const capturedCount = Object.values(photos).filter(
    (arr) => (arr?.length ?? 0) > 0
  ).length;
  const activeSlotMeta = activeCameraSlot
    ? CAPTURE_SLOTS.find((s) => s.key === activeCameraSlot)
    : null;

  return (
    <div className="space-y-6">
      {/* Top Return Bar */}
      <div className="border border-black/15 bg-white p-5 sm:p-7">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-semibold text-black/65 transition-colors hover:text-black"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Products</span>
        </button>
        <h1 className="mt-2.5 text-[22px] font-bold leading-tight tracking-tight text-black sm:text-[28px]">
          Show us your product. We&rsquo;ll take care of the rest.
        </h1>
      </div>

      {/* Step 1 — Capture product */}
      <div className="border border-black/15 bg-white p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-bold text-black">
            1. Capture product
          </h2>
          <span className="border border-black/15 bg-neutral-50 px-2.5 py-1 text-[12px] font-semibold text-black/70">
            {capturedCount}/{CAPTURE_SLOTS.length}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CAPTURE_SLOTS.map((slot) => {
            const slotPhotos = photos[slot.key] ?? [];
            const isMaxed = slotPhotos.length >= MAX_PHOTOS_PER_SLOT;
            return (
              <div
                key={slot.key}
                className="flex flex-col justify-between border border-[#E3E1DA] bg-[#FAF9F6] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[14px] font-semibold text-[#111315]">
                    {slot.label}
                  </p>
                  {slotPhotos.length > 0 && (
                    <span className="bg-[#ECEFEA] px-2 py-0.5 text-[11px] font-semibold text-[#2C3E35]">
                      {slotPhotos.length}/{MAX_PHOTOS_PER_SLOT}
                    </span>
                  )}
                </div>

                {slotPhotos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {slotPhotos.map((src, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square overflow-hidden border border-[#E3E1DA] bg-white"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${slot.label} ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(slot.key, idx)}
                          aria-label={`Remove ${slot.label} photo ${idx + 1}`}
                          className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center bg-black/75 text-white transition-colors hover:bg-red-600"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isMaxed}
                    onClick={() => setActiveCameraSlot(slot.key)}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 border border-[#2C3E35]/35 bg-white px-2 text-[13px] font-semibold text-[#2C3E35] transition-colors hover:border-[#2C3E35] hover:bg-[#ECEFEA] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Camera</span>
                  </button>
                  <label
                    className={`inline-flex h-11 items-center justify-center gap-1.5 border border-[#E3E1DA] bg-white px-2 text-[13px] font-medium text-[#111315] transition-colors ${
                      isMaxed
                        ? "cursor-not-allowed opacity-45"
                        : "cursor-pointer hover:border-[#2C3E35]"
                    }`}
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Gallery</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={isMaxed}
                      onChange={(e) => handleGallerySelect(slot.key, e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>

        {activeCameraSlot && activeSlotMeta && (
          <CameraCaptureModal
            slotLabel={activeSlotMeta.label}
            capturedCount={(photos[activeCameraSlot] ?? []).length}
            maxPhotos={MAX_PHOTOS_PER_SLOT}
            onCapture={(dataUrl) => appendPhoto(activeCameraSlot, dataUrl)}
            onClose={() => setActiveCameraSlot(null)}
          />
        )}
      </div>

      {/* Step 2 — Product information */}
      <div className="border border-black/15 bg-white p-5 sm:p-7">
        <h2 className="text-[17px] font-bold text-black">
          2. Product information
        </h2>

        {/* Centralised Catalogue Auto-Match Banner */}
        {centralisedMatch && (
          <div className="mt-5 flex items-start gap-3 border border-[#D6DDD8] bg-[#ECEFEA] p-4">
            <Layers
              className="mt-0.5 h-5 w-5 shrink-0 text-[#2C3E35]"
              aria-hidden="true"
            />
            <div>
              <p className="text-[14.5px] font-bold text-[#111315]">
                Matched Centralised Product: {centralisedMatch.officialTitle}
              </p>
              <p className="mt-0.5 text-[13px] text-[#3E4340]">
                {centralisedMatch.otherSellersCount} other sellers already offer
                this verified barcode. Ample links your offer to the shared
                profile — just set your selling price and stock.
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Product name - Required */}
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="flex items-center justify-between text-[13px] font-semibold text-black">
              <span>Product name</span>
              <span className="font-mono text-[10px] uppercase text-black/60">
                Required
              </span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Samsung 25W Travel Adapter"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Categories - Required (multi-select) */}
          <div className="sm:col-span-2">
            <label className="flex items-center justify-between text-[13px] font-semibold text-black">
              <span>Categories (select one or more)</span>
              <span className="font-mono text-[10px] uppercase text-black/60">
                Required
              </span>
            </label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {categories.length === 0 ? (
                <p className="border border-[#E3E1DA] bg-[#FAF9F6] px-3.5 py-2.5 text-[13px] text-[#5A5D65]">
                  No categories yet. Add one in the Categories tab or save as
                  draft.
                </p>
              ) : (
                categories.map((cat) => {
                  const selected = categoryIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`inline-flex h-[42px] cursor-pointer items-center gap-1.5 border px-3.5 text-[13.5px] font-medium transition-colors ${
                        selected
                          ? "border-[#2C3E35] bg-[#2C3E35] text-white"
                          : "border-[#E3E1DA] bg-white text-[#111315] hover:border-[#2C3E35]"
                      }`}
                    >
                      {selected && (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{cat.name}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Brand - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Brand</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g., Samsung"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Barcode / EAN - If available */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Barcode / EAN</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If available
              </span>
            </label>
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Try 8806090924518"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[13.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Model number - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Model number</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="text"
              value={modelNumber}
              onChange={(e) => setModelNumber(e.target.value)}
              placeholder="e.g., EP-TA800"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* MRP - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>MRP (₹)</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="number"
              min="0"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              placeholder="1699"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Selling price - Required */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black">
              <span>Selling price (₹)</span>
              <span className="font-mono text-[10px] uppercase text-black/60">
                Required
              </span>
            </label>
            <input
              type="number"
              min="0"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              placeholder="1199"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Available quantity - Required */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black">
              <span>Available quantity</span>
              <span className="font-mono text-[10px] uppercase text-black/60">
                Required
              </span>
            </label>
            <input
              type="number"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="12"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Net weight / volume - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Net weight / volume</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="text"
              value={netWeight}
              onChange={(e) => setNetWeight(e.target.value)}
              placeholder="e.g., 52g or 250ml"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Packed weight - Required or mark unknown */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black">
              <span>Packed weight</span>
              <span className="font-mono text-[10px] uppercase text-black/60">
                Required
              </span>
            </label>
            <input
              type="text"
              disabled={packedWeightUnknown}
              value={packedWeightUnknown ? "Unknown" : packedWeight}
              onChange={(e) => setPackedWeight(e.target.value)}
              placeholder="e.g., 120g"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none disabled:bg-neutral-100 disabled:text-black/50"
            />
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[12.5px] text-black/70">
              <input
                type="checkbox"
                checked={packedWeightUnknown}
                onChange={(e) => setPackedWeightUnknown(e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              <span>Mark packed weight as unknown</span>
            </label>
          </div>

          {/* Package dimensions - If available */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Package dimensions</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If available
              </span>
            </label>
            <input
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="e.g., 10 × 6 × 4 cm"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Colour / Size / Variant - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Colour / Size / Variant</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="text"
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              placeholder="e.g., Black · 25W"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Expiry date - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Expiry date</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="text"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              placeholder="MM / YYYY"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Warranty - If applicable */}
          <div>
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Warranty</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                If applicable
              </span>
            </label>
            <input
              type="text"
              value={warranty}
              onChange={(e) => setWarranty(e.target.value)}
              placeholder="e.g., 1 year brand warranty"
              className="mt-1.5 h-[46px] w-full rounded-none border border-black/25 px-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>

          {/* Additional information - Optional */}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="flex items-center justify-between text-[13px] font-semibold text-black/80">
              <span>Additional information</span>
              <span className="font-mono text-[10px] uppercase text-black/45">
                Optional
              </span>
            </label>
            <textarea
              rows={2}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Anything else our catalogue team should know (optional)"
              className="mt-1.5 w-full rounded-none border border-black/25 p-3.5 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Step 3 — Submit */}
      <div className="border border-black/15 bg-white p-6 sm:p-8">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black/55">
          Step 3 — Submit
        </span>
        {formError && (
          <p className="mt-2 text-[14px] font-medium text-red-600">
            {formError}
          </p>
        )}

        <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={() => handleSubmit("draft")}
            className="inline-flex h-[50px] w-full cursor-pointer items-center justify-center border border-black/25 bg-white px-6 text-[15px] font-semibold text-black transition-colors hover:border-black sm:w-auto"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("submit")}
            className="inline-flex h-[50px] w-full cursor-pointer items-center justify-center bg-[#2C3E35] px-7 text-[15px] font-semibold text-white transition-colors hover:bg-[#202E27] sm:w-auto"
          >
            Submit to Ample &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { CameraCaptureModal } from "./CameraCaptureModal";
import {
  MarketplaceListingCard,
  type MarketplacePreviewData,
  MarketplacePreviewModal,
} from "./MarketplacePreviewModal";
import {
  ArrowLeftIcon as ArrowLeft,
  CameraIcon as Camera,
  ImagePlusIcon as ImagePlus,
  LayersIcon as Layers,
  XIcon as X,
} from "./Icons";
import {
  checkCustomerBarcode,
  createCustomerProductDraft,
  type CustomerBarcodeCheckResult,
  type CustomerCategoryItem,
  type CustomerProductPhoto,
  CustomerApiError,
  deleteCustomerProductPhoto,
  getCustomerProduct,
  submitCustomerProduct,
  updateCustomerProduct,
  uploadCustomerProductPhoto,
} from "@/lib/customerApi";

interface AddProductFlowProps {
  categories: CustomerCategoryItem[];
  initialProductId?: string | null;
  onCancel: () => void;
  onSaved: () => void;
}

type ApiSlot = CustomerProductPhoto["slot"];

const CAPTURE_SLOTS: {
  key: ApiSlot;
  label: string;
  note: string;
}[] = [
  { key: "front", label: "Front photograph", note: "Main face of product" },
  { key: "back", label: "Back photograph", note: "Back details" },
  { key: "side", label: "Side photographs", note: "Multiple allowed" },
  { key: "packaging", label: "Packaging photograph", note: "Box or seal" },
  {
    key: "information_label",
    label: "Product information label",
    note: "Specs or ingredients",
  },
  {
    key: "barcode",
    label: "Barcode scan or photograph",
    note: "EAN / UPC label",
  },
  { key: "mrp_label", label: "MRP label photograph", note: "Printed price tag" },
];

function parseDimensions(
  raw: string
): { length?: number; width?: number; height?: number } | null {
  const nums = raw
    .split(/[x×,\s]+/i)
    .map((n) => Number(n.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (nums.length === 0) return null;
  return {
    ...(nums[0] ? { length: nums[0] } : {}),
    ...(nums[1] ? { width: nums[1] } : {}),
    ...(nums[2] ? { height: nums[2] } : {}),
  };
}

export function AddProductFlow({
  categories,
  initialProductId,
  onCancel,
  onSaved,
}: AddProductFlowProps) {
  const [productId, setProductId] = useState<string | null>(
    initialProductId ?? null
  );
  const [loading, setLoading] = useState(Boolean(initialProductId));
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [categoryIds, setCategoryIds] = useState<string[]>(() =>
    categories[0]?.id ? [categories[0].id] : []
  );
  const [brand, setBrand] = useState("");
  const [barcode, setBarcode] = useState("");
  const [modelNumber, setModelNumber] = useState("");
  const [mrp, setMrp] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [netWeight, setNetWeight] = useState("");
  const [packedWeight, setPackedWeight] = useState("");
  const [packedWeightUnknown, setPackedWeightUnknown] = useState(false);
  const [dimensions, setDimensions] = useState("");
  const [variant, setVariant] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("");
  const [warranty, setWarranty] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [photos, setPhotos] = useState<CustomerProductPhoto[]>([]);
  const [actionNote, setActionNote] = useState<string | null>(null);
  const [requiredSlots, setRequiredSlots] = useState<string[]>([]);

  const [activeCameraSlot, setActiveCameraSlot] = useState<ApiSlot | null>(
    null
  );
  const [barcodeResult, setBarcodeResult] =
    useState<CustomerBarcodeCheckResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!initialProductId) return;
    let cancelled = false;
    async function load() {
      try {
        const p = await getCustomerProduct(initialProductId!);
        if (cancelled) return;
        setProductId(p.id);
        setName(p.name ?? "");
        setCategoryIds(p.categoryIds ?? []);
        setBrand(p.brand ?? "");
        setBarcode(p.barcode ?? "");
        setModelNumber(p.modelNumber ?? "");
        setMrp(p.mrpPaise !== null ? String(p.mrpPaise / 100) : "");
        setSellingPrice(
          p.sellingPricePaise !== null ? String(p.sellingPricePaise / 100) : ""
        );
        setQuantity(String(p.quantity ?? 0));
        setNetWeight(p.netWeightOrVolume ?? "");
        setPackedWeight(
          p.packedWeightGrams !== null ? String(p.packedWeightGrams) : ""
        );
        setPackedWeightUnknown(Boolean(p.packedWeightUnknown));
        if (p.dimensionsCm) {
          const { length, width, height } = p.dimensionsCm;
          setDimensions([length, width, height].filter(Boolean).join(" x "));
        }
        setVariant(p.variant ?? "");
        setExpiryMonth(p.expiryMonth ?? "");
        setWarranty(p.warranty ?? "");
        setAdditionalInfo(p.additionalInformation ?? "");
        setPhotos(p.photos ?? []);
        setActionNote(p.actionNote ?? null);
        setRequiredSlots(p.requiredSlots ?? []);
      } catch (err) {
        if (!cancelled) {
          setFormError(
            err instanceof CustomerApiError
              ? err.message
              : "Failed to load product details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [initialProductId]);

  // Debounced barcode check against central catalogue
  useEffect(() => {
    const clean = barcode.trim();
    if (clean.length < 4) {
      const t = window.setTimeout(() => setBarcodeResult(null), 0);
      return () => window.clearTimeout(t);
    }
    const timer = window.setTimeout(() => {
      void checkCustomerBarcode(clean)
        .then((res) => setBarcodeResult(res))
        .catch(() => setBarcodeResult(null));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [barcode]);

  const ensureDraftId = async (): Promise<string> => {
    if (productId) return productId;
    const created = await createCustomerProductDraft({
      name: name.trim() || "Untitled Product",
      categoryIds,
    });
    setProductId(created.id);
    return created.id;
  };

  const handleUploadFile = async (slot: ApiSlot, file: File) => {
    setBusy(true);
    setFormError(null);
    try {
      const pid = await ensureDraftId();
      const uploaded = await uploadCustomerProductPhoto(pid, slot, file);
      setPhotos((prev) =>
        slot === "side"
          ? [...prev, uploaded]
          : [...prev.filter((p) => p.slot !== slot), uploaded]
      );
    } catch (err) {
      setFormError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to upload photograph."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGallerySelect = (
    slot: ApiSlot,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    void (async () => {
      for (const f of files) {
        await handleUploadFile(slot, f);
      }
    })();
  };

  const handleCameraCapture = async (slot: ApiSlot, file: File) => {
    setBusy(true);
    setFormError(null);
    try {
      const pid = await ensureDraftId();
      const uploaded = await uploadCustomerProductPhoto(pid, slot, file);
      setPhotos((prev) =>
        slot === "side"
          ? [...prev, uploaded]
          : [...prev.filter((p) => p.slot !== slot), uploaded]
      );
      if (slot !== "side") {
        setActiveCameraSlot(null);
      }
    } catch (err) {
      const msg =
        err instanceof CustomerApiError
          ? err.message
          : "Failed to upload photograph.";
      setFormError(msg);
      throw new Error(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleRemovePhoto = async (photoId: string) => {
    if (!productId || busy) return;
    setBusy(true);
    setFormError(null);
    try {
      await deleteCustomerProductPhoto(productId, photoId);
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    } catch (err) {
      setFormError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to remove photograph."
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleCategory = (catId: string) => {
    setCategoryIds((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId]
    );
  };

  const handleSave = async (mode: "draft" | "submit") => {
    if (busy) return;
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
      if (!packedWeightUnknown && (!packedWeight.trim() || Number(packedWeight) <= 0)) {
        setFormError(
          "Enter packed weight in grams or tick 'Mark packed weight as unknown'."
        );
        return;
      }
    }

    setBusy(true);
    setFormError(null);
    try {
      const pid = await ensureDraftId();
      await updateCustomerProduct(pid, {
        name: name.trim() || "Untitled Product",
        categoryIds,
        brand: brand.trim() || null,
        barcode: barcode.trim() || null,
        modelNumber: modelNumber.trim() || null,
        mrpPaise: mrp.trim() ? Math.round(Number(mrp) * 100) : null,
        sellingPricePaise: sellingPrice.trim()
          ? Math.round(Number(sellingPrice) * 100)
          : null,
        quantity: quantity.trim() ? Math.max(0, Math.round(Number(quantity))) : 0,
        netWeightOrVolume: netWeight.trim() || null,
        packedWeightUnknown,
        packedWeightGrams: packedWeightUnknown
          ? null
          : packedWeight.trim()
            ? Math.round(Number(packedWeight))
            : null,
        dimensionsCm: parseDimensions(dimensions),
        variant: variant.trim() || null,
        expiryMonth: expiryMonth.trim() || null,
        warranty: warranty.trim() || null,
        additionalInformation: additionalInfo.trim() || null,
      });

      if (mode === "submit") {
        await submitCustomerProduct(pid);
      }

      onSaved();
    } catch (err) {
      setFormError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to save product."
      );
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="border border-black/15 bg-white p-8 text-center text-sm text-black/60">
        Loading product...
      </div>
    );
  }

  const distinctSlots = new Set(photos.map((p) => p.slot)).size;
  const activeSlotMeta = activeCameraSlot
    ? CAPTURE_SLOTS.find((s) => s.key === activeCameraSlot)
    : null;

  const selectedCategoryNames = categoryIds
    .map((id) => categories.find((c) => c.id === id)?.name)
    .filter((v): v is string => Boolean(v));

  const livePreviewData: MarketplacePreviewData = {
    name,
    brand: brand.trim() || null,
    categories: selectedCategoryNames,
    modelNumber: modelNumber.trim() || null,
    variant: variant.trim() || null,
    barcode: barcode.trim() || null,
    mrpRupees: mrp.trim() && Number.isFinite(Number(mrp)) ? Number(mrp) : null,
    sellingPriceRupees:
      sellingPrice.trim() && Number.isFinite(Number(sellingPrice))
        ? Number(sellingPrice)
        : null,
    quantity:
      quantity.trim() && Number.isFinite(Number(quantity))
        ? Math.max(0, Math.round(Number(quantity)))
        : null,
    netWeight: netWeight.trim() || null,
    packedWeightGrams:
      !packedWeightUnknown &&
      packedWeight.trim() &&
      Number.isFinite(Number(packedWeight))
        ? Math.round(Number(packedWeight))
        : null,
    packedWeightUnknown,
    dimensions: dimensions.trim() || null,
    expiryMonth: expiryMonth.trim() || null,
    warranty: warranty.trim() || null,
    additionalInfo: additionalInfo.trim() || null,
    photos,
    statusLabel: "Live Draft Preview",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border border-black/15 bg-white p-5 sm:flex-row sm:items-center sm:p-7">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-semibold text-black/65 transition-colors hover:text-black"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Products</span>
          </button>

          <h1 className="mt-3 text-[24px] font-bold tracking-tight text-black sm:text-[28px]">
            {initialProductId ? "Edit & Submit Product" : "Add Product"}
          </h1>
          <p className="mt-1 text-[14px] text-black/60">
            Capture photographs and basic details. Ample prepares the full
            centralised listing for your approval.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="inline-flex h-[44px] shrink-0 cursor-pointer items-center justify-center border border-black bg-white px-5 text-[13.5px] font-semibold text-black transition-colors hover:bg-black hover:text-white"
        >
          Preview in Marketplace
        </button>

        {actionNote && (
          <div className="mt-4 border-l-4 border-amber-500 bg-amber-50 p-3.5 text-[13.5px] font-medium text-amber-950 sm:col-span-2">
            Reviewer note: {actionNote}
            {requiredSlots.length > 0 && (
              <span className="mt-1 block font-mono text-[11.5px]">
                Required slots: {requiredSlots.join(", ")}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Live Marketplace Preview + Form Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <div className="space-y-6 xl:col-span-8">

      {/* Step 1: Photos */}
      <div className="border border-black/15 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-bold text-black">
              1. Product Photographs
            </h2>
            <p className="mt-0.5 text-[13px] text-black/55">
              {distinctSlots} of {CAPTURE_SLOTS.length} photo types captured
            </p>
          </div>
          {productId && (
            <span className="font-mono text-[11px] text-black/50">
              {productId}
            </span>
          )}
        </div>

        <div className="mt-4 border-l-4 border-[#2C3E35] bg-[#ECEFEA] px-4 py-3 text-[13px] leading-relaxed text-[#202E27]">
          <span className="font-semibold">Don&apos;t worry about studio quality.</span>{" "}
          Just capture or upload a clear, well-lit picture of your product — our
          team handles background removal, editing, and marketplace formatting
          for you.
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAPTURE_SLOTS.map((slot) => {
            const slotPhotos = photos.filter((p) => p.slot === slot.key);
            const isRequired = requiredSlots.includes(slot.key);
            return (
              <div
                key={slot.key}
                className={`border p-4 ${
                  isRequired
                    ? "border-amber-500 bg-amber-50/40"
                    : "border-black/15 bg-neutral-50/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13.5px] font-bold text-black">
                      {slot.label}
                    </p>
                    <p className="text-[11.5px] text-black/55">{slot.note}</p>
                  </div>
                  {isRequired && (
                    <span className="bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                      Required
                    </span>
                  )}
                </div>

                {slotPhotos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {slotPhotos.map((ph) => (
                      <div
                        key={ph.id}
                        className="relative aspect-square overflow-hidden border border-black/15 bg-white"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ph.url}
                          alt={slot.label}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRemovePhoto(ph.id)}
                          aria-label="Remove photo"
                          className="absolute top-1 right-1 flex h-5 w-5 cursor-pointer items-center justify-center bg-black/75 text-white hover:bg-red-600"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setActiveCameraSlot(slot.key)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border border-black/25 bg-white px-2.5 py-2 text-[12px] font-semibold text-black hover:border-black disabled:opacity-50"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Camera</span>
                  </button>
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 border border-black/25 bg-white px-2.5 py-2 text-[12px] font-semibold text-black hover:border-black">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gallery</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple={slot.key === "side"}
                      disabled={busy}
                      onChange={(e) => handleGallerySelect(slot.key, e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 2: Details */}
      <div className="border border-black/15 bg-white p-5 sm:p-7 space-y-5">
        <h2 className="text-[17px] font-bold text-black">
          2. Product Information
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Product name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 10,000 mAh Power Bank"
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] text-black focus:border-black focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Barcode (EAN / UPC)
            </label>
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Scan or enter digits"
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 font-mono text-[14px] text-black focus:border-black focus:outline-none"
            />
            {barcodeResult?.matched && barcodeResult.profile && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 bg-[#ECEFEA] px-2.5 py-1 text-[12px] font-medium text-[#2C3E35]">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Matched: {barcodeResult.profile.name} (
                  {barcodeResult.profile.sellerCount} sellers)
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Categories */}
        <div>
          <span className="block text-[13px] font-semibold text-black/75">
            Categories *
          </span>
          {categories.length === 0 ? (
            <p className="mt-1.5 text-[13px] text-red-600">
              Create at least one category in the Categories tab first.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = categoryIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={`cursor-pointer border px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      selected
                        ? "border-[#2C3E35] bg-[#2C3E35] text-white"
                        : "border-black/20 bg-white text-black hover:border-black"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Brand
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Model number
            </label>
            <input
              type="text"
              value={modelNumber}
              onChange={(e) => setModelNumber(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Variant (color / size)
            </label>
            <input
              type="text"
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              MRP (₹)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Selling price (₹) *
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Available stock *
            </label>
            <input
              type="number"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Net weight / volume
            </label>
            <input
              type="text"
              value={netWeight}
              onChange={(e) => setNetWeight(e.target.value)}
              placeholder="e.g. 210 g"
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Packed weight (grams)
            </label>
            <input
              type="number"
              min="1"
              disabled={packedWeightUnknown}
              value={packedWeight}
              onChange={(e) => setPackedWeight(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none disabled:bg-neutral-100"
            />
            <label className="mt-1.5 inline-flex items-center gap-2 text-[12px] text-black/70 cursor-pointer">
              <input
                type="checkbox"
                checked={packedWeightUnknown}
                onChange={(e) => setPackedWeightUnknown(e.target.checked)}
              />
              <span>Mark packed weight as unknown</span>
            </label>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Dimensions (L x W x H cm)
            </label>
            <input
              type="text"
              value={dimensions}
              onChange={(e) => setDimensions(e.target.value)}
              placeholder="16 x 9 x 4"
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Expiry month (YYYY-MM)
            </label>
            <input
              type="text"
              value={expiryMonth}
              onChange={(e) => setExpiryMonth(e.target.value)}
              placeholder="2028-06"
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Warranty
            </label>
            <input
              type="text"
              value={warranty}
              onChange={(e) => setWarranty(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black/75">
              Additional info
            </label>
            <input
              type="text"
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              className="mt-1.5 h-[44px] w-full border border-black/25 px-3.5 text-[14px] focus:border-black focus:outline-none"
            />
          </div>
        </div>

        {formError && (
          <p className="text-[13.5px] font-medium text-red-600">{formError}</p>
        )}

        <div className="flex flex-col gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSave("draft")}
            className="inline-flex h-[46px] cursor-pointer items-center justify-center border border-black/25 bg-white px-6 text-[14px] font-semibold text-black hover:border-black disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSave("submit")}
            className="inline-flex h-[46px] cursor-pointer items-center justify-center bg-[#2C3E35] px-7 text-[14.5px] font-semibold text-white hover:bg-[#202E27] disabled:opacity-50"
          >
            {busy ? "Submitting..." : "Submit to Ample"}
          </button>
        </div>
      </div>
        </div>

        {/* Real-time sticky Marketplace Preview */}
        <aside className="xl:sticky xl:top-6 xl:col-span-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-black/55">
              Live Marketplace Preview
            </span>
            <span className="text-[11px] font-medium text-emerald-700">
              Updates in real time
            </span>
          </div>
          <MarketplaceListingCard
            data={livePreviewData}
            onOpenFullPreview={() => setPreviewOpen(true)}
          />
        </aside>
      </div>

      {previewOpen && (
        <MarketplacePreviewModal
          data={livePreviewData}
          onClose={() => setPreviewOpen(false)}
        />
      )}

      {activeCameraSlot && activeSlotMeta && (
        <CameraCaptureModal
          slotLabel={activeSlotMeta.label}
          capturedCount={photos.filter((p) => p.slot === activeCameraSlot).length}
          maxPhotos={activeCameraSlot === "side" ? 5 : 1}
          onCapture={(file) => handleCameraCapture(activeCameraSlot, file)}
          onClose={() => setActiveCameraSlot(null)}
        />
      )}
    </div>
  );
}

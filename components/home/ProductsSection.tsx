"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CustomDropdown } from "./CustomDropdown";
import {
  CheckIcon as Check,
  LayersIcon as Layers,
  PackageIcon as Package,
  PlusIcon as Plus,
  SearchIcon as Search,
  TrashIcon as Trash2,
  XIcon as X,
} from "./Icons";
import { AddProductFlow } from "./AddProductFlow";
import {
  type MarketplacePreviewData,
  MarketplacePreviewModal,
} from "./MarketplacePreviewModal";
import { PRODUCT_STATUS_META, type ProductStatus } from "./types";
import {
  approveCustomerPreparedListing,
  CustomerApiError,
  type CustomerCategoryItem,
  type CustomerPreparedListing,
  type CustomerProductApiStatus,
  type CustomerProductListItem,
  deleteCustomerProduct,
  getCustomerProduct,
  listCustomerCategories,
  listCustomerProducts,
  previewCustomerPreparedListing,
  updateCustomerProductOffer,
} from "@/lib/customerApi";

interface ProductsSectionProps {
  initialStatusFilter: ProductStatus | "All";
  initialCategoryFilter: string | "All";
  isAdding: boolean;
  onSetAdding: (adding: boolean) => void;
  onProductsChanged?: () => void;
}

const API_TO_UI: Record<CustomerProductApiStatus, ProductStatus> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under review",
  action_required: "Action required",
  in_preparation: "In preparation",
  ready_for_approval: "Ready for approval",
  launch_ready: "Launch ready",
  live: "Live",
};

const UI_TO_API: Record<ProductStatus, CustomerProductApiStatus> = {
  Draft: "draft",
  Submitted: "submitted",
  "Under review": "under_review",
  "Action required": "action_required",
  "In preparation": "in_preparation",
  "Ready for approval": "ready_for_approval",
  "Launch ready": "launch_ready",
  Live: "live",
};

const FILTER_STATUSES: Array<ProductStatus | "All"> = [
  "All",
  "Draft",
  "Submitted",
  "Under review",
  "Action required",
  "In preparation",
  "Ready for approval",
  "Launch ready",
  "Live",
];

export function ProductsSection({
  initialStatusFilter,
  initialCategoryFilter,
  isAdding,
  onSetAdding,
  onProductsChanged,
}: ProductsSectionProps) {
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "All">(
    initialStatusFilter
  );
  const [categoryFilter, setCategoryFilter] = useState<string | "All">(
    initialCategoryFilter
  );
  const [searchQuery, setSearchQuery] = useState("");

  const [categories, setCategories] = useState<CustomerCategoryItem[]>([]);
  const [products, setProducts] = useState<CustomerProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [offerDrafts, setOfferDrafts] = useState<
    Record<string, { price: string; qty: string }>
  >({});
  const [savedOfferId, setSavedOfferId] = useState<string | null>(null);
  const [pendingDeleteProduct, setPendingDeleteProduct] =
    useState<CustomerProductListItem | null>(null);

  // Listing Approval Preview Modal
  const [previewListing, setPreviewListing] =
    useState<CustomerPreparedListing | null>(null);
  // Real-time Marketplace Preview Modal
  const [marketplacePreview, setMarketplacePreview] =
    useState<MarketplacePreviewData | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, prods] = await Promise.all([
        listCustomerCategories(),
        listCustomerProducts({
          q: searchQuery.trim() || undefined,
          categoryId: categoryFilter !== "All" ? categoryFilter : undefined,
          status:
            statusFilter !== "All" ? UI_TO_API[statusFilter] : undefined,
          page: 1,
          limit: 50,
        }),
      ]);
      setCategories(cats);
      setProducts(prods.items);
      const drafts: Record<string, { price: string; qty: string }> = {};
      for (const p of prods.items) {
        drafts[p.id] = {
          price:
            p.sellingPricePaise !== null
              ? String(p.sellingPricePaise / 100)
              : "",
          qty: String(p.quantity),
        };
      }
      setOfferDrafts(drafts);
    } catch (err) {
      setError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const handleSaveOffer = async (productId: string) => {
    const draft = offerDrafts[productId];
    if (!draft || busy) return;
    const priceNum = Number(draft.price);
    const qtyNum = Number(draft.qty);
    if (!Number.isFinite(priceNum) || priceNum <= 0 || !Number.isFinite(qtyNum) || qtyNum < 0) {
      setError("Enter a valid positive price and non-negative stock.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const updated = await updateCustomerProductOffer(productId, {
        sellingPricePaise: Math.round(priceNum * 100),
        quantity: Math.round(qtyNum),
      });
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                sellingPricePaise: updated.sellingPricePaise,
                quantity: updated.quantity,
              }
            : p
        )
      );
      setSavedOfferId(productId);
      window.setTimeout(() => setSavedOfferId(null), 1500);
    } catch (err) {
      setError(
        err instanceof CustomerApiError ? err.message : "Failed to update offer."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleOpenMarketplacePreview = async (product: CustomerProductListItem) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const full = await getCustomerProduct(product.id);
      const dims = full.dimensionsCm
        ? [
            full.dimensionsCm.length,
            full.dimensionsCm.width,
            full.dimensionsCm.height,
          ]
            .filter(Boolean)
            .join(" x ")
        : null;
      const catNames = (full.categoryIds ?? [])
        .map((id) => categoryNameById.get(id))
        .filter((v): v is string => Boolean(v));
      setMarketplacePreview({
        name: full.name,
        brand: full.brand,
        categories: catNames,
        modelNumber: full.modelNumber,
        variant: full.variant,
        barcode: full.barcode,
        mrpRupees: full.mrpPaise !== null ? full.mrpPaise / 100 : null,
        sellingPriceRupees:
          full.sellingPricePaise !== null ? full.sellingPricePaise / 100 : null,
        quantity: full.quantity,
        netWeight: full.netWeightOrVolume,
        packedWeightGrams: full.packedWeightGrams,
        packedWeightUnknown: full.packedWeightUnknown,
        dimensions: dims || null,
        expiryMonth: full.expiryMonth,
        warranty: full.warranty,
        additionalInfo: full.additionalInformation,
        photos: full.photos ?? [],
        statusLabel: API_TO_UI[full.status],
      });
    } catch (err) {
      setError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to load marketplace preview."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleOpenPreviewListing = async (productId: string) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const listing = await previewCustomerPreparedListing(productId);
      setPreviewListing(listing);
    } catch (err) {
      setError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to load prepared listing."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleApproveListing = async () => {
    if (!previewListing || busy) return;
    setBusy(true);
    setError(null);
    try {
      await approveCustomerPreparedListing(
        previewListing.productId,
        previewListing.revision
      );
      setPreviewListing(null);
      await loadData();
      onProductsChanged?.();
    } catch (err) {
      setError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to approve listing."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteProduct || busy) return;
    setBusy(true);
    setError(null);
    try {
      await deleteCustomerProduct(pendingDeleteProduct.id);
      setPendingDeleteProduct(null);
      await loadData();
      onProductsChanged?.();
    } catch (err) {
      setError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to delete product."
      );
    } finally {
      setBusy(false);
    }
  };

  if (isAdding || editingProductId) {
    return (
      <AddProductFlow
        categories={categories}
        initialProductId={editingProductId}
        onCancel={() => {
          onSetAdding(false);
          setEditingProductId(null);
        }}
        onSaved={() => {
          onSetAdding(false);
          setEditingProductId(null);
          void loadData();
          onProductsChanged?.();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Add CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E3E1DA] bg-white p-5 sm:p-7">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111315] sm:text-[26px]">
            Products
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onSetAdding(true)}
          className="inline-flex h-[46px] cursor-pointer items-center gap-2 bg-[#2C3E35] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search + Category & Status Filter Bar */}
      <div className="border border-black/15 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-black/45"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or barcode"
              className="h-[46px] w-full rounded-none border border-black/25 bg-white pr-4 pl-10 text-[14px] text-black placeholder:text-black/40 focus:border-black focus:outline-none"
            />
          </div>

          <CustomDropdown
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            ariaLabel="Filter by category"
            className="w-full sm:w-52"
            options={[
              { value: "All", label: "All categories" },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />

          <CustomDropdown
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as ProductStatus | "All")}
            ariaLabel="Filter by product status"
            className="w-full sm:w-56"
            options={FILTER_STATUSES.map((s) => ({
              value: s,
              label: s === "All" ? "All statuses" : s,
            }))}
          />
        </div>
      </div>

      {error && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700">
          {error}
        </div>
      )}

      {loading && products.length === 0 ? (
        <div className="border border-[#E3E1DA] bg-white p-10 text-center text-sm text-[#5A5D65]">
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div className="border border-[#E3E1DA] bg-white p-10 text-center sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center bg-[#ECEFEA] text-[#2C3E35]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-[18px] font-bold text-[#111315]">
            No products found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#5A5D65]">
            Capture photos and add a few basic details — our Ample team will
            prepare the full listing for you.
          </p>
          <button
            type="button"
            onClick={() => onSetAdding(true)}
            className="mt-6 inline-flex h-[46px] cursor-pointer items-center gap-2 bg-[#2C3E35] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => {
            const uiStatus = API_TO_UI[product.status];
            const meta = PRODUCT_STATUS_META[uiStatus];
            const catNames = product.categoryIds
              .map((id) => categoryNameById.get(id))
              .filter(Boolean)
              .join(", ");
            const catLabel = catNames || "Uncategorised";
            const draft = offerDrafts[product.id] ?? { price: "", qty: "0" };

            return (
              <div
                key={product.id}
                className="border border-black/15 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  {/* Left: Thumbnail + Info */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-black/15 bg-neutral-100">
                      {product.thumbnailUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={product.thumbnailUrl}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package
                          className="h-6 w-6 text-black/35"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`border px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] ${meta.badgeClass}`}
                        >
                          {uiStatus}
                        </span>
                        <span className="font-sans text-[12.5px] text-black/55">
                          {meta.meaning}
                        </span>
                      </div>

                      <h3 className="mt-2 text-[17px] font-bold text-black">
                        {product.name}
                      </h3>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-black/60">
                        <span>{catLabel}</span>
                        {product.brand && <span>· {product.brand}</span>}
                        {product.variant && <span>· {product.variant}</span>}
                        {product.barcode && (
                          <span className="font-mono text-[12px]">
                            · EAN {product.barcode}
                          </span>
                        )}
                      </div>

                      {product.catalogue && (
                        <div className="mt-2 inline-flex items-center gap-1.5 border border-black/15 bg-neutral-50 px-2.5 py-1 text-[12px] text-black/75">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Centralised profile · {product.catalogue.sellerCount}{" "}
                            sellers · Your independent price &amp; stock
                          </span>
                        </div>
                      )}

                      {product.actionNote && (
                        <p className="mt-2 border-l-2 border-amber-500 pl-2.5 text-[13px] font-medium text-amber-900">
                          {product.actionNote}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Independent Price / Stock + Actions */}
                  <div className="grid grid-cols-2 items-end gap-2.5 border-t border-black/10 pt-4 sm:flex sm:flex-wrap sm:gap-3 lg:border-t-0 lg:pt-0">
                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-black/50">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={draft.price}
                        onChange={(e) =>
                          setOfferDrafts((prev) => ({
                            ...prev,
                            [product.id]: { ...draft, price: e.target.value },
                          }))
                        }
                        className="mt-1 h-[40px] w-full rounded-none border border-black/25 px-2.5 text-[14px] font-semibold text-black focus:border-black focus:outline-none sm:w-24"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-black/50">
                        Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draft.qty}
                        onChange={(e) =>
                          setOfferDrafts((prev) => ({
                            ...prev,
                            [product.id]: { ...draft, qty: e.target.value },
                          }))
                        }
                        className="mt-1 h-[40px] w-full rounded-none border border-black/25 px-2.5 text-[14px] font-semibold text-black focus:border-black focus:outline-none sm:w-20"
                      />
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleOpenMarketplacePreview(product)}
                      className="h-[40px] cursor-pointer border border-black/25 bg-white px-3 text-[12.5px] font-semibold text-black hover:border-black disabled:opacity-50"
                    >
                      Preview
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveOffer(product.id)}
                      className="h-[40px] cursor-pointer border border-black/25 bg-white px-3 text-[12.5px] font-semibold text-black hover:border-black disabled:opacity-50"
                    >
                      Save Offer
                    </button>

                    {savedOfferId === product.id && (
                      <span className="inline-flex h-[40px] items-center gap-1 text-[12.5px] font-medium text-emerald-700">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved
                      </span>
                    )}

                    {(product.status === "draft" ||
                      product.status === "action_required") && (
                      <button
                        type="button"
                        onClick={() => setEditingProductId(product.id)}
                        className="h-[40px] cursor-pointer bg-[#2C3E35] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
                      >
                        Edit &amp; Submit
                      </button>
                    )}

                    {product.status === "ready_for_approval" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleOpenPreviewListing(product.id)}
                        className="h-[40px] cursor-pointer bg-emerald-700 px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
                      >
                        Approve Listing &rarr;
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPendingDeleteProduct(product)}
                      aria-label={`Delete ${product.name}`}
                      title={`Delete ${product.name}`}
                      className="inline-flex h-[40px] w-[40px] cursor-pointer items-center justify-center border border-[#E3E1DA] bg-white text-black/45 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Real-time Marketplace Preview Modal */}
      {marketplacePreview && (
        <MarketplacePreviewModal
          data={marketplacePreview}
          onClose={() => setMarketplacePreview(null)}
        />
      )}

      {/* Prepared Listing Preview & Approval Modal */}
      {previewListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewListing(null)}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto border border-[#E3E1DA] bg-white p-6 text-[#111315] shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewListing(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center text-black/50 hover:text-black"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <span className="inline-block bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-emerald-800">
              Revision {previewListing.revision} · Ready for approval
            </span>
            <h2 className="mt-3 text-[20px] font-bold text-black">
              {previewListing.title}
            </h2>
            {previewListing.description && (
              <p className="mt-2 text-[14px] leading-relaxed text-black/70">
                {previewListing.description}
              </p>
            )}

            {previewListing.images.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {previewListing.images.map((img) => (
                  <div
                    key={img.id}
                    className="aspect-square overflow-hidden border border-black/15 bg-neutral-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={previewListing.title ?? "Listing image"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-black/10 pt-3 text-[13px] text-black/75">
              <p>
                Price:{" "}
                <span className="font-semibold text-black">
                  {previewListing.sellingPricePaise !== null
                    ? `₹${(previewListing.sellingPricePaise / 100).toFixed(2)}`
                    : "—"}
                </span>{" "}
                · Stock:{" "}
                <span className="font-semibold text-black">
                  {previewListing.quantity}
                </span>
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPreviewListing(null)}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center border border-[#E3E1DA] bg-white px-5 text-[14px] font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleApproveListing()}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center bg-emerald-700 px-6 text-[14px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {busy ? "Approving..." : "Confirm & Approve Listing"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Product Warning Modal */}
      {pendingDeleteProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-title"
          onClick={() => setPendingDeleteProduct(null)}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-[440px] overflow-y-auto rounded-none border border-[#E3E1DA] bg-white p-6 text-[#111315] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPendingDeleteProduct(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center text-black/50 transition-colors hover:bg-black/5 hover:text-black"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <span className="inline-block bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-red-700">
              Warning
            </span>
            <h2
              id="delete-product-title"
              className="mt-3 text-[20px] font-bold tracking-tight text-[#111315]"
            >
              Delete &ldquo;{pendingDeleteProduct.name}&rdquo;?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5A5D65]">
              This product, its pricing, and any captured photos will be
              permanently removed from your seller portal.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setPendingDeleteProduct(null)}
                className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center border border-[#E3E1DA] bg-white px-5 text-[14px] font-medium text-[#111315] transition-colors hover:border-[#2C3E35] sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center bg-red-600 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50 sm:w-auto"
              >
                {busy ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

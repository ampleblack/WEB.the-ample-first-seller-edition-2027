"use client";

import React, { useMemo, useState } from "react";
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
  PRODUCT_STATUS_META,
  type ProductStatus,
  type SellerCategory,
  type SellerProduct,
} from "./types";

interface ProductsSectionProps {
  categories: SellerCategory[];
  products: SellerProduct[];
  initialStatusFilter: ProductStatus | "All";
  initialCategoryFilter: string | "All";
  isAdding: boolean;
  onSetAdding: (adding: boolean) => void;
  onSaveProduct: (product: SellerProduct, mode: "draft" | "submit") => void;
  onUpdateOffer: (id: string, sellingPrice: string, quantity: string) => void;
  onApproveListing: (id: string) => void;
  onDeleteProduct: (id: string) => void;
}

function firstPhoto(val: string[] | string | undefined): string | undefined {
  if (!val) return undefined;
  return Array.isArray(val) ? val[0] : val;
}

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
  categories,
  products,
  initialStatusFilter,
  initialCategoryFilter,
  isAdding,
  onSetAdding,
  onSaveProduct,
  onUpdateOffer,
  onApproveListing,
  onDeleteProduct,
}: ProductsSectionProps) {
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "All">(
    initialStatusFilter
  );
  const [categoryFilter, setCategoryFilter] = useState<string | "All">(
    initialCategoryFilter
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [editingDraft, setEditingDraft] = useState<SellerProduct | null>(null);
  const [savedOfferId, setSavedOfferId] = useState<string | null>(null);
  const [pendingDeleteProduct, setPendingDeleteProduct] =
    useState<SellerProduct | null>(null);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (categoryFilter !== "All" && !p.categoryIds.includes(categoryFilter))
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q)
      );
    });
  }, [products, statusFilter, categoryFilter, searchQuery]);

  if (isAdding || editingDraft) {
    return (
      <AddProductFlow
        categories={categories}
        initialDraft={editingDraft}
        onCancel={() => {
          onSetAdding(false);
          setEditingDraft(null);
        }}
        onSaveProduct={(prod, mode) => {
          onSaveProduct(prod, mode);
          onSetAdding(false);
          setEditingDraft(null);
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

      {products.length === 0 ? (
        <div className="border border-[#E3E1DA] bg-white p-10 text-center sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center bg-[#ECEFEA] text-[#2C3E35]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-[18px] font-bold text-[#111315]">
            No products yet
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
            <span>Add First Product</span>
          </button>
        </div>
      ) : (
        <>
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
                  placeholder="Search product or barcode"
                  className="h-[46px] w-full rounded-none border border-black/20 bg-white pr-4 pl-10 text-[14.5px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
                />
              </div>

              <CustomDropdown
                ariaLabel="Filter by category"
                value={categoryFilter}
                onChange={setCategoryFilter}
                className="sm:w-56"
                options={[
                  {
                    value: "All",
                    label: "All Categories",
                    meta: String(products.length),
                  },
                  ...categories.map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                    meta: String(
                      products.filter((p) => p.categoryIds.includes(cat.id))
                        .length
                    ),
                  })),
                ]}
              />
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {FILTER_STATUSES.map((st) => {
                const active = statusFilter === st;
                const count =
                  st === "All"
                    ? products.length
                    : products.filter((p) => p.status === st).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? "border-[#2C3E35] bg-[#2C3E35] text-white"
                        : "border-[#E3E1DA] bg-white text-[#5A5D65] hover:border-[#2C3E35] hover:text-[#111315]"
                    }`}
                  >
                    <span>{st}</span>
                    <span
                      className={`text-[12px] ${
                        active ? "text-white/75" : "text-black/45"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Rows */}
          {filteredProducts.length === 0 ? (
            <div className="border border-black/15 bg-white p-10 text-center">
              <p className="font-sans text-[16px] font-semibold text-black">
                No products match this view
              </p>
              <p className="mt-1 text-[14px] text-black/60">
                Try clearing your filter or add a new product in under a minute.
              </p>
              <button
                type="button"
                onClick={() => onSetAdding(true)}
                className="mt-5 inline-flex h-[46px] cursor-pointer items-center gap-2 bg-[#2C3E35] px-6 text-[14.5px] font-semibold text-white hover:bg-[#202E27]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Product</span>
              </button>
            </div>
          ) : (
        <div className="space-y-4">
          {filteredProducts.map((product) => {
            const meta = PRODUCT_STATUS_META[product.status];
            const previewSrc =
              firstPhoto(product.photos.front) ||
              firstPhoto(product.photos.packaging) ||
              firstPhoto(product.photos.back);
            const catNames = product.categoryIds
              .map((id) => categoryNameById.get(id))
              .filter(Boolean)
              .join(", ");
            const catLabel = catNames || "Uncategorised";

            return (
              <div
                key={product.id}
                className="border border-black/15 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  {/* Left: Thumbnail + Info */}
                  <div className="flex items-start gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-black/15 bg-neutral-100">
                      {previewSrc ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={previewSrc}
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
                          {product.status}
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

                      {product.centralisedProfile && (
                        <div className="mt-2 inline-flex items-center gap-1.5 border border-black/15 bg-neutral-50 px-2.5 py-1 text-[12px] text-black/75">
                          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Centralised profile ·{" "}
                            {product.centralisedProfile.otherSellersCount}{" "}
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
                        min="0"
                        value={product.sellingPrice}
                        onChange={(e) => {
                          onUpdateOffer(
                            product.id,
                            e.target.value,
                            product.quantity
                          );
                          setSavedOfferId(product.id);
                          window.setTimeout(() => setSavedOfferId(null), 1500);
                        }}
                        className="mt-1 h-[42px] w-full rounded-none border border-black/25 px-2.5 text-[14px] font-semibold text-black focus:border-black focus:outline-none sm:h-[40px] sm:w-24"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold uppercase tracking-[0.1em] text-black/50">
                        Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={product.quantity}
                        onChange={(e) => {
                          onUpdateOffer(
                            product.id,
                            product.sellingPrice,
                            e.target.value
                          );
                          setSavedOfferId(product.id);
                          window.setTimeout(() => setSavedOfferId(null), 1500);
                        }}
                        className="mt-1 h-[42px] w-full rounded-none border border-black/25 px-2.5 text-[14px] font-semibold text-black focus:border-black focus:outline-none sm:h-[40px] sm:w-20"
                      />
                    </div>

                    {savedOfferId === product.id && (
                      <span className="inline-flex h-[40px] items-center gap-1 text-[12.5px] font-medium text-emerald-700">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved
                      </span>
                    )}

                    {(product.status === "Draft" ||
                      product.status === "Action required") && (
                      <button
                        type="button"
                        onClick={() => setEditingDraft(product)}
                        className="h-[40px] cursor-pointer bg-[#2C3E35] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
                      >
                        Edit &amp; Submit
                      </button>
                    )}

                    {product.status === "Ready for approval" && (
                      <button
                        type="button"
                        onClick={() => onApproveListing(product.id)}
                        className="h-[40px] cursor-pointer bg-emerald-700 px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-emerald-800"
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
        </>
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
                onClick={() => {
                  onDeleteProduct(pendingDeleteProduct.id);
                  setPendingDeleteProduct(null);
                }}
                className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center bg-red-600 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-red-700 sm:w-auto"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

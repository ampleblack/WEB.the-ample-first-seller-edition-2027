"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon as ArrowRight,
  FolderIcon as FolderOpen,
  PlusIcon as Plus,
  TrashIcon as Trash2,
  XIcon as X,
} from "./Icons";
import {
  createCustomerCategory,
  CustomerApiError,
  type CustomerCategoryItem,
  deleteCustomerCategory,
  listCustomerCategories,
} from "@/lib/customerApi";

interface CategoriesSectionProps {
  onViewCategoryProducts: (categoryId: string) => void;
  onCategoriesChanged?: () => void;
}

export function CategoriesSection({
  onViewCategoryProducts,
  onCategoriesChanged,
}: CategoriesSectionProps) {
  const [categories, setCategories] = useState<CustomerCategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [pendingDeleteCat, setPendingDeleteCat] =
    useState<CustomerCategoryItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const items = await listCustomerCategories();
      setCategories(items);
    } catch (err) {
      setListError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategories();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCategories]);

  useEffect(() => {
    if (!isModalOpen) return;

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
        setModalError(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isModalOpen]);

  const openModal = () => {
    setNewName("");
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalError(null);
  };

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setModalError("Please enter a category name.");
      return;
    }
    if (busy) return;
    setBusy(true);
    setModalError(null);
    try {
      const created = await createCustomerCategory(trimmed);
      setCategories((prev) => [...prev, created]);
      setNewName("");
      setIsModalOpen(false);
      onCategoriesChanged?.();
    } catch (err) {
      setModalError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to create category."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteCat || busy) return;
    setBusy(true);
    setDeleteError(null);
    try {
      await deleteCustomerCategory(pendingDeleteCat.id);
      setCategories((prev) =>
        prev.filter((c) => c.id !== pendingDeleteCat.id)
      );
      setPendingDeleteCat(null);
      onCategoriesChanged?.();
    } catch (err) {
      setDeleteError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to delete category."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E3E1DA] bg-white p-5 sm:p-7">
        <h1 className="text-[22px] font-bold tracking-tight text-[#111315] sm:text-[26px]">
          Categories
        </h1>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex h-[46px] cursor-pointer items-center justify-center gap-2 bg-[#2C3E35] px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Category</span>
        </button>
      </div>

      {listError && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] font-medium text-red-700">
          {listError}
        </div>
      )}

      {loading && categories.length === 0 ? (
        <div className="border border-[#E3E1DA] bg-white p-10 text-center text-sm text-[#5A5D65]">
          Loading categories...
        </div>
      ) : categories.length === 0 ? (
        <div className="border border-[#E3E1DA] bg-white p-10 text-center sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center bg-[#ECEFEA] text-[#2C3E35]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-[18px] font-bold text-[#111315]">
            No categories yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#5A5D65]">
            Create simple product groups for your shop. You can organise
            products into one or more categories.
          </p>
          <button
            type="button"
            onClick={openModal}
            className="mt-6 inline-flex h-[46px] cursor-pointer items-center justify-center gap-2 bg-[#2C3E35] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between border border-[#E3E1DA] bg-white p-5 transition-colors hover:border-[#2C3E35]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#ECEFEA] text-[#2C3E35]">
                      <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-[16px] font-bold text-[#111315]">
                      {cat.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setPendingDeleteCat(cat);
                    }}
                    aria-label={`Delete ${cat.name}`}
                    title={`Delete ${cat.name}`}
                    className="cursor-pointer p-1.5 text-black/40 transition-colors hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="mt-1.5 text-[13.5px] text-black/60">
                  {cat.productCount}{" "}
                  {cat.productCount === 1 ? "product" : "products"}
                </p>

                {cat.preview.length > 0 && (
                  <ul className="mt-3 space-y-1.5 border-t border-black/10 pt-3">
                    {cat.preview.map((prod) => (
                      <li
                        key={prod.id}
                        className="flex items-center justify-between gap-2 text-[13px]"
                      >
                        <span className="truncate font-medium text-black">
                          {prod.name}
                        </span>
                        <span className="shrink-0 text-[12px] text-black/55">
                          {prod.sellingPricePaise !== null
                            ? `₹${(prod.sellingPricePaise / 100).toFixed(0)}`
                            : "—"}
                        </span>
                      </li>
                    ))}
                    {cat.productCount > cat.preview.length && (
                      <li className="text-[12px] text-black/50">
                        +{cat.productCount - cat.preview.length} more
                      </li>
                    )}
                  </ul>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#ECEAE3] pt-3">
                <span
                  className={`truncate px-2 py-0.5 text-[11.5px] font-medium ${
                    cat.ampleCategory
                      ? "bg-[#ECEFEA] text-[#2C3E35]"
                      : "bg-[#F4F2EC] text-[#5A5D65]"
                  }`}
                >
                  {cat.ampleCategory
                    ? `Ample: ${cat.ampleCategory}`
                    : "Pending mapping"}
                </span>
                <button
                  type="button"
                  onClick={() => onViewCategoryProducts(cat.id)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[13px] font-semibold text-[#2C3E35] underline underline-offset-4 hover:text-[#202E27]"
                >
                  <span>View products</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Category Blur Overlay Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-category-modal-title"
          onClick={closeModal}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-none border border-black/15 bg-white p-6 text-black shadow-[0_28px_70px_-16px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[3px]"
              style={{
                background:
                  "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
              }}
            />

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close modal"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-none text-black/50 transition-colors hover:bg-black/5 hover:text-black"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <h2
              id="add-category-modal-title"
              className="pr-8 text-[22px] font-bold tracking-tight text-black"
            >
              Add Category
            </h2>

            <form onSubmit={handleAdd} className="mt-5">
              <label
                htmlFor="new-category-input"
                className="block text-[13px] font-semibold text-black/75"
              >
                Category name
              </label>
              <input
                ref={inputRef}
                id="new-category-input"
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (modalError) setModalError(null);
                }}
                placeholder="e.g., Power Banks, Adapters"
                className="mt-2 h-[48px] w-full rounded-none border border-black/25 bg-white px-4 text-[15px] text-black placeholder:text-black/35 focus:border-black focus:outline-none"
              />
              {modalError && (
                <p className="mt-2 text-[13px] font-medium text-red-600">
                  {modalError}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center border border-black/20 bg-white px-5 text-[14px] font-medium text-black transition-colors hover:border-black sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex h-[46px] w-full cursor-pointer items-center justify-center bg-[#2C3E35] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#202E27] disabled:opacity-60 sm:w-auto"
                >
                  {busy ? "Adding..." : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Category Warning Modal */}
      {pendingDeleteCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-category-title"
          onClick={() => setPendingDeleteCat(null)}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-[440px] overflow-y-auto rounded-none border border-[#E3E1DA] bg-white p-6 text-[#111315] shadow-[0_28px_70px_-16px_rgba(0,0,0,0.35)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPendingDeleteCat(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center text-black/50 transition-colors hover:bg-black/5 hover:text-black"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            <span className="inline-block bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-red-700">
              Warning
            </span>
            <h2
              id="delete-category-title"
              className="mt-3 text-[20px] font-bold tracking-tight text-[#111315]"
            >
              Delete &ldquo;{pendingDeleteCat.name}&rdquo;?
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#5A5D65]">
              {pendingDeleteCat.productCount > 0
                ? `${pendingDeleteCat.productCount} ${
                    pendingDeleteCat.productCount === 1
                      ? "product is"
                      : "products are"
                  } currently in this category. Move or remove them first.`
                : "No products are currently assigned to this category."}
            </p>

            {deleteError && (
              <p className="mt-3 text-[13px] font-medium text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
              <button
                type="button"
                onClick={() => setPendingDeleteCat(null)}
                className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center border border-[#E3E1DA] bg-white px-5 text-[14px] font-medium text-[#111315] transition-colors hover:border-[#2C3E35] sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center bg-red-600 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60 sm:w-auto"
              >
                {busy ? "Deleting..." : "Delete Category"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

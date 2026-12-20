"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { PlusIcon as Plus } from "@/components/home/Icons";
import { AmpleWordmark } from "@/components/AmpleWordmark";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { MyBusinessSection } from "@/components/home/MyBusinessSection";
import { OverviewSection } from "@/components/home/OverviewSection";
import { ProductsSection } from "@/components/home/ProductsSection";
import {
  INITIAL_BUSINESS,
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  type BusinessProfile,
  type PortalSection,
  type ProductStatus,
  type SellerCategory,
  type SellerProduct,
} from "@/components/home/types";

const STORAGE_KEY = "ample_first_seller_portal_v1";

const PRIMARY_TABS: { id: PortalSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "business", label: "My Business" },
  { id: "categories", label: "Categories" },
  { id: "products", label: "Products" },
];

export default function SellerPortalHomePage() {
  const [activeSection, setActiveSection] = useState<PortalSection>("overview");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "All">(
    "All"
  );
  const [categoryFilter, setCategoryFilter] = useState<string | "All">("All");
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const [business, setBusiness] = useState<BusinessProfile>(INITIAL_BUSINESS);
  const [categories, setCategories] =
    useState<SellerCategory[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<SellerProduct[]>(INITIAL_PRODUCTS);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted seller portal data once on client mount
  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            business?: BusinessProfile;
            categories?: SellerCategory[];
            products?: SellerProduct[];
          };
          if (parsed.business) setBusiness(parsed.business);
          if (parsed.categories) setCategories(parsed.categories);
          if (parsed.products) {
            setProducts(
              parsed.products.map((p) => ({
                ...p,
                categoryIds: Array.isArray(p.categoryIds)
                  ? p.categoryIds
                  : p.categoryId
                    ? [p.categoryId]
                    : [],
              }))
            );
          }
        }
      } catch {
        // Ignore invalid localStorage payloads
      }
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ business, categories, products })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, business, categories, products]);

  const handleNavigate = (
    section: PortalSection,
    nextStatusFilter?: ProductStatus,
    nextCategoryFilter?: string
  ) => {
    setActiveSection(section);
    setIsAddingProduct(false);
    setStatusFilter(nextStatusFilter ?? "All");
    setCategoryFilter(nextCategoryFilter ?? "All");
  };

  const handleStartAddProduct = () => {
    setActiveSection("products");
    setIsAddingProduct(true);
  };

  const handleAddCategory = (name: string) => {
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name },
    ]);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setProducts((prev) =>
      prev.map((p) => ({
        ...p,
        categoryIds: p.categoryIds.filter((cid) => cid !== id),
      }))
    );
    if (categoryFilter === id) {
      setCategoryFilter("All");
    }
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveProduct = (
    product: SellerProduct,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _mode: "draft" | "submit"
  ) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
    setStatusFilter("All");
  };

  const handleUpdateOffer = (
    id: string,
    sellingPrice: string,
    quantity: string
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, sellingPrice, quantity, updatedAt: "Just now" } : p
      )
    );
  };

  const handleApproveListing = (id: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: "Launch ready", updatedAt: "Just now" }
          : p
      )
    );
  };

  return (
    <div
      style={{ fontFamily: "var(--font-inter), sans-serif" }}
      className="portal-inter min-h-screen w-full bg-[#fff] text-[#111315]"
    >
      {/* Top Portal Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E3E1DA] bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-3.5 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-2 transition-opacity hover:opacity-80"
              aria-label="AMPLE First Seller Edition"
            >
              <AmpleWordmark
                showThe={false}
                idPrefix="portal-ample"
                className="h-[14px] w-auto sm:h-[16px]"
              />
            </Link>
            <span className="hidden border border-[#D6DDD8] bg-[#ECEFEA] px-2 py-0.5 text-[11px] font-semibold text-[#2C3E35] xs:inline-block sm:inline-block">
              ABC-123
            </span>
          </div>

          {/* Desktop 4 Primary Tabs */}
          <nav
            aria-label="Seller portal sections"
            className="hidden items-center gap-1 md:flex"
          >
            {PRIMARY_TABS.map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigate(tab.id)}
                  className={`cursor-pointer px-4 py-2 text-[14.5px] font-semibold transition-colors ${active
                      ? "bg-[#2C3E35] text-white"
                      : "text-[#5A5D65] hover:bg-[#F1EFEA] hover:text-[#111315]"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleStartAddProduct}
            className="inline-flex h-[42px] cursor-pointer items-center gap-1.5 bg-[#2C3E35] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        </div>

        {/* Mobile / Tablet 4 Primary Tabs */}
        <nav
          aria-label="Seller portal sections mobile"
          className="flex border-t border-[#E3E1DA] bg-white px-3 py-2 md:hidden"
        >
          <div className="flex w-full items-center justify-between gap-1.5 overflow-x-auto">
            {PRIMARY_TABS.map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleNavigate(tab.id)}
                  className={`flex min-h-[40px] flex-1 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap px-2.5 py-2 text-[12.5px] font-semibold transition-colors sm:px-4 sm:text-[13.5px] ${active
                      ? "bg-[#2C3E35] text-white"
                      : "text-[#5A5D65] hover:bg-[#F1EFEA] hover:text-[#111315]"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1320px] px-3.5 py-5 pb-12 sm:px-8 sm:py-8 lg:px-10">
        {activeSection === "overview" && (
          <OverviewSection
            business={business}
            categories={categories}
            products={products}
            onNavigate={handleNavigate}
            onStartAddProduct={handleStartAddProduct}
          />
        )}

        {activeSection === "business" && (
          <MyBusinessSection
            business={business}
            onUpdateBusiness={setBusiness}
          />
        )}

        {activeSection === "categories" && (
          <CategoriesSection
            categories={categories}
            products={products}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onViewCategoryProducts={(catId) =>
              handleNavigate("products", undefined, catId)
            }
          />
        )}

        {activeSection === "products" && (
          <ProductsSection
            key={`${statusFilter}-${categoryFilter}`}
            categories={categories}
            products={products}
            initialStatusFilter={statusFilter}
            initialCategoryFilter={categoryFilter}
            isAdding={isAddingProduct}
            onSetAdding={setIsAddingProduct}
            onSaveProduct={handleSaveProduct}
            onUpdateOffer={handleUpdateOffer}
            onApproveListing={handleApproveListing}
            onDeleteProduct={handleDeleteProduct}
          />
        )}
      </main>
    </div>
  );
}

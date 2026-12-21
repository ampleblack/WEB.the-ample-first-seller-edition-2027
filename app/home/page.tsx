"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlusIcon as Plus } from "@/components/home/Icons";
import { AmpleWordmark } from "@/components/AmpleWordmark";
import { CategoriesSection } from "@/components/home/CategoriesSection";
import { MyBusinessSection } from "@/components/home/MyBusinessSection";
import { OverviewSection } from "@/components/home/OverviewSection";
import { ProductsSection } from "@/components/home/ProductsSection";
import {
  clearCustomerSession,
  CustomerApiError,
  type CustomerDashboardData,
  type CustomerSellerProfile,
  getCustomerAccessTokenRemainingSeconds,
  getCustomerDashboard,
  getCustomerMe,
  getCustomerSession,
  logoutCustomerSession,
  refreshCustomerSession,
} from "@/lib/customerApi";
import {
  type PortalSection,
  type ProductStatus,
} from "@/components/home/types";

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const PRIMARY_TABS: { id: PortalSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "business", label: "My Business" },
  { id: "categories", label: "Categories" },
  { id: "products", label: "Products" },
];

export default function SellerPortalHomePage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<PortalSection>("overview");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "All">(
    "All"
  );
  const [categoryFilter, setCategoryFilter] = useState<string | "All">("All");
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const [seller, setSeller] = useState<CustomerSellerProfile | null>(null);
  const [dashboard, setDashboard] = useState<CustomerDashboardData | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const [me, dash] = await Promise.all([
        getCustomerMe(),
        getCustomerDashboard(),
      ]);
      setSeller(me);
      setDashboard(dash);
    } catch (err) {
      if (err instanceof CustomerApiError && err.statusCode === 401) {
        clearCustomerSession();
        router.replace("/");
        return;
      }
      setOverviewError(
        err instanceof CustomerApiError
          ? err.message
          : "Failed to load seller dashboard."
      );
    } finally {
      setOverviewLoading(false);
    }
  }, [router]);

  // Auth guard + real-time session timer + auto-refresh before expiry
  useEffect(() => {
    const ses = getCustomerSession();
    if (!ses) {
      clearCustomerSession();
      router.replace("/");
      return;
    }
    const initTimer = window.setTimeout(() => {
      setSeller(ses.seller);
      setSessionSeconds(getCustomerAccessTokenRemainingSeconds());
      void loadOverview();
    }, 0);

    let refreshing = false;
    const interval = window.setInterval(() => {
      const current = getCustomerSession();
      if (!current) {
        clearCustomerSession();
        router.replace("/");
        return;
      }
      const rem = getCustomerAccessTokenRemainingSeconds();
      setSessionSeconds(rem);
      if (rem <= 15 && !refreshing) {
        refreshing = true;
        void refreshCustomerSession()
          .then((updated) => {
            if (!updated) {
              clearCustomerSession();
              router.replace("/");
            } else {
              setSessionSeconds(getCustomerAccessTokenRemainingSeconds());
            }
          })
          .finally(() => {
            refreshing = false;
          });
      }
    }, 1000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, [router, loadOverview]);

  const handleNavigate = (
    section: PortalSection,
    nextStatusFilter?: ProductStatus,
    nextCategoryFilter?: string
  ) => {
    setActiveSection(section);
    setIsAddingProduct(false);
    setStatusFilter(nextStatusFilter ?? "All");
    setCategoryFilter(nextCategoryFilter ?? "All");
    if (section === "overview") {
      void loadOverview();
    }
  };

  const handleLogout = async () => {
    await logoutCustomerSession();
    router.replace("/");
  };

  const handleStartAddProduct = () => {
    setActiveSection("products");
    setIsAddingProduct(true);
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
              {seller ? `ASR ${seller.asrId}` : "..."}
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

          <div className="flex items-center gap-2">
            <span
              className="hidden border border-[#E3E1DA] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#5A5D65] sm:inline-flex"
            >
              Session {formatTimer(sessionSeconds)}
            </span>
            <button
              type="button"
              onClick={handleStartAddProduct}
              className="inline-flex h-[42px] cursor-pointer items-center gap-1.5 bg-[#2C3E35] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#202E27]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Product</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-[42px] cursor-pointer items-center border border-[#E3E1DA] bg-white px-3 text-[12.5px] font-semibold text-[#5A5D65] transition-colors hover:border-[#111315] hover:text-[#111315]"
            >
              Logout
            </button>
          </div>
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
            seller={seller}
            dashboard={dashboard}
            loading={overviewLoading}
            error={overviewError}
            onNavigate={handleNavigate}
            onStartAddProduct={handleStartAddProduct}
          />
        )}

        {activeSection === "business" && <MyBusinessSection />}

        {activeSection === "categories" && (
          <CategoriesSection
            onViewCategoryProducts={(catId) =>
              handleNavigate("products", undefined, catId)
            }
            onCategoriesChanged={() => void loadOverview()}
          />
        )}

        {activeSection === "products" && (
          <ProductsSection
            key={`${statusFilter}-${categoryFilter}`}
            initialStatusFilter={statusFilter}
            initialCategoryFilter={categoryFilter}
            isAdding={isAddingProduct}
            onSetAdding={setIsAddingProduct}
            onProductsChanged={() => void loadOverview()}
          />
        )}
      </main>
    </div>
  );
}

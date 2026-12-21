"use client";

import React from "react";
import {
  ArrowRightIcon as ArrowRight,
  CheckIcon as Check,
  PlusIcon as Plus,
} from "./Icons";
import {
  PRODUCT_STATUS_META,
  type PortalSection,
  type ProductStatus,
} from "./types";
import type {
  CustomerDashboardData,
  CustomerSellerProfile,
} from "@/lib/customerApi";

interface OverviewSectionProps {
  seller: CustomerSellerProfile | null;
  dashboard: CustomerDashboardData | null;
  loading: boolean;
  error: string | null;
  onNavigate: (section: PortalSection, statusFilter?: ProductStatus) => void;
  onStartAddProduct: () => void;
}

const API_TO_UI_STATUS: Array<{
  apiKey: keyof CustomerDashboardData["productStatus"];
  uiStatus: ProductStatus;
}> = [
  { apiKey: "draft", uiStatus: "Draft" },
  { apiKey: "submitted", uiStatus: "Submitted" },
  { apiKey: "under_review", uiStatus: "Under review" },
  { apiKey: "action_required", uiStatus: "Action required" },
  { apiKey: "in_preparation", uiStatus: "In preparation" },
  { apiKey: "ready_for_approval", uiStatus: "Ready for approval" },
  { apiKey: "launch_ready", uiStatus: "Launch ready" },
  { apiKey: "live", uiStatus: "Live" },
];

function mapUpdateStatusToUi(apiStatus: string): ProductStatus | undefined {
  return API_TO_UI_STATUS.find((s) => s.apiKey === apiStatus)?.uiStatus;
}

function mapStepToSection(key: string): PortalSection | null {
  if (key === "businessDetails") return "business";
  if (key === "categoriesCreated") return "categories";
  if (key === "firstProductSubmitted") return "products";
  return null;
}

export function OverviewSection({
  seller,
  dashboard,
  loading,
  error,
  onNavigate,
  onStartAddProduct,
}: OverviewSectionProps) {
  if (loading && !dashboard) {
    return (
      <div className="border border-[#E3E1DA] bg-white p-8 text-center text-sm text-[#5A5D65]">
        Loading seller overview...
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const storeName = dashboard?.storeName ?? seller?.storeName ?? "Seller Store";
  const asrId = dashboard?.asrId ?? seller?.asrId ?? "";
  const percent = dashboard?.onboarding.percent ?? 0;
  const steps = dashboard?.onboarding.steps ?? [];
  const updates = dashboard?.updates ?? [];
  const notice =
    dashboard?.notice ??
    "Matching barcodes link to Ample’s centralised catalogue automatically.";
  const counts = dashboard?.productStatus;

  return (
    <div className="space-y-6">
      {/* Direct Action Banner — Flat Deep Forest Green */}
      <div className="bg-[#2C3E35] p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#B7C4BC]">
              <span>{storeName}</span>
              {asrId && <span>· ASR {asrId}</span>}
              {seller?.businessStatus && (
                <span className="border border-white/25 px-2 py-0.5 text-[11px] uppercase tracking-wider text-white">
                  {seller.businessStatus}
                </span>
              )}
            </div>
            <h1 className="mt-1 text-[24px] font-bold leading-tight tracking-[-0.025em] text-white sm:text-[30px]">
              You bring the products. We do the listing.
            </h1>
          </div>

          <div className="grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:shrink-0 sm:flex-wrap">
            <button
              type="button"
              onClick={onStartAddProduct}
              className="inline-flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 bg-white px-5 text-[14.5px] font-semibold text-[#2C3E35] transition-colors hover:bg-[#ECEFEA] sm:w-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Product</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("business")}
              className="inline-flex h-[48px] w-full cursor-pointer items-center justify-center border border-white/30 bg-transparent px-5 text-[14.5px] font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              My Business
            </button>
          </div>
        </div>
      </div>

      {/* Onboarding + Actionable Updates */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="border border-[#E3E1DA] bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-bold text-[#111315]">
              Onboarding Progress
            </h2>
            <span className="bg-[#ECEFEA] px-2.5 py-0.5 text-[13px] font-bold text-[#2C3E35]">
              {percent}%
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full bg-[#ECEAE3]">
            <div
              className="h-full bg-[#2C3E35] transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {steps.map((step) => {
              const target = !step.complete
                ? mapStepToSection(step.key)
                : null;
              return (
                <button
                  key={step.key}
                  type="button"
                  disabled={!target}
                  onClick={() => {
                    if (target) onNavigate(target);
                  }}
                  className={`flex items-center gap-3 border px-3.5 py-3 text-left transition-colors ${
                    step.complete
                      ? "border-[#D6DDD8] bg-[#F5F7F5]"
                      : target
                        ? "cursor-pointer border-[#E3E1DA] bg-[#FAF9F6] hover:border-[#2C3E35]"
                        : "border-[#E3E1DA] bg-[#FAF9F6]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                      step.complete
                        ? "border-[#2C3E35] bg-[#2C3E35] text-white"
                        : "border-[#C7C4BA] bg-white text-transparent"
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-medium text-[#111315]">
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Announcements / Direct Actions */}
        <div className="border border-[#E3E1DA] bg-white p-5 sm:p-6 lg:col-span-5">
          <h2 className="text-[17px] font-bold text-[#111315]">Updates</h2>
          <div className="mt-3 space-y-2.5">
            {updates.map((upd) => {
              const uiStatus = mapUpdateStatusToUi(upd.status);
              const isAction = upd.status === "action_required";
              return (
                <button
                  key={upd.status}
                  type="button"
                  onClick={() => onNavigate("products", uiStatus)}
                  className={`flex w-full cursor-pointer items-center justify-between border px-4 py-3 text-left transition-colors ${
                    isAction
                      ? "border-[#EED9C7] bg-[#FDF4EC] hover:bg-[#FAEBDD]"
                      : "border-[#D6DDD8] bg-[#ECEFEA] hover:bg-[#DFE5E1]"
                  }`}
                >
                  <span
                    className={`text-[14px] font-semibold ${
                      isAction ? "text-[#8A4414]" : "text-[#2C3E35]"
                    }`}
                  >
                    {upd.message}
                  </span>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${
                      isAction ? "text-[#8A4414]" : "text-[#2C3E35]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
            <div className="border border-[#E3E1DA] bg-[#FAF9F6] px-4 py-3">
              <p className="text-[13.5px] text-[#5A5D65]">{notice}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Status Grid */}
      <div className="border border-[#E3E1DA] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[17px] font-bold text-[#111315]">
            Product Status
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("products")}
            className="inline-flex cursor-pointer items-center gap-1 text-[13.5px] font-semibold text-[#2C3E35] underline underline-offset-4 hover:text-[#202E27]"
          >
            <span>All ({counts?.all ?? 0})</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {API_TO_UI_STATUS.map(({ apiKey, uiStatus }) => {
            const meta = PRODUCT_STATUS_META[uiStatus];
            const count = counts ? counts[apiKey] : 0;
            return (
              <button
                key={apiKey}
                type="button"
                onClick={() => onNavigate("products", uiStatus)}
                className="flex min-h-[72px] cursor-pointer items-center justify-between gap-2 border border-[#E3E1DA] bg-white px-3 py-3 text-left transition-colors hover:border-[#2C3E35] hover:bg-[#F5F7F5] sm:px-3.5"
              >
                <span
                  className={`truncate border px-1.5 py-0.5 text-[10.5px] font-semibold sm:px-2 sm:text-[11px] ${meta.badgeClass}`}
                >
                  {uiStatus}
                </span>
                <span className="shrink-0 text-[18px] font-bold text-[#111315] sm:text-[20px]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

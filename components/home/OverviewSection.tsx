"use client";

import React from "react";
import {
  ArrowRightIcon as ArrowRight,
  CheckIcon as Check,
  PlusIcon as Plus,
} from "./Icons";
import {
  PRODUCT_STATUS_META,
  type BusinessProfile,
  type PortalSection,
  type ProductStatus,
  type SellerCategory,
  type SellerProduct,
} from "./types";

interface OverviewSectionProps {
  business: BusinessProfile;
  categories: SellerCategory[];
  products: SellerProduct[];
  onNavigate: (section: PortalSection, statusFilter?: ProductStatus) => void;
  onStartAddProduct: () => void;
}

const ALL_STATUSES: ProductStatus[] = [
  "Draft",
  "Submitted",
  "Under review",
  "Action required",
  "In preparation",
  "Ready for approval",
  "Launch ready",
  "Live",
];

export function OverviewSection({
  business,
  categories,
  products,
  onNavigate,
  onStartAddProduct,
}: OverviewSectionProps) {
  const onboardingSteps = [
    { title: "Invitation verified", done: true },
    {
      title: "Business details",
      done: Boolean(business.businessName && business.address),
    },
    { title: "Categories created", done: categories.length > 0 },
    {
      title: "First product submitted",
      done: products.some((p) => p.status !== "Draft"),
    },
  ];

  const completedCount = onboardingSteps.filter((s) => s.done).length;
  const progressPercent = Math.round(
    (completedCount / onboardingSteps.length) * 100
  );

  const statusCounts = ALL_STATUSES.map((status) => ({
    status,
    count: products.filter((p) => p.status === status).length,
    ...PRODUCT_STATUS_META[status],
  }));

  const readyToApproveCount = products.filter(
    (p) => p.status === "Ready for approval"
  ).length;
  const actionRequiredCount = products.filter(
    (p) => p.status === "Action required"
  ).length;

  return (
    <div className="space-y-6">
      {/* Direct Action Banner — Flat Deep Forest Green */}
      <div className="bg-[#2C3E35] p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[13px] font-medium text-[#B7C4BC]">
              {business.businessName}
            </p>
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
              {progressPercent}%
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full bg-[#ECEAE3]">
            <div
              className="h-full bg-[#2C3E35] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {onboardingSteps.map((step) => (
              <div
                key={step.title}
                className={`flex items-center gap-3 border px-3.5 py-3 ${
                  step.done
                    ? "border-[#D6DDD8] bg-[#F5F7F5]"
                    : "border-[#E3E1DA] bg-[#FAF9F6]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center border ${
                    step.done
                      ? "border-[#2C3E35] bg-[#2C3E35] text-white"
                      : "border-[#C7C4BA] bg-white text-transparent"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span className="text-[14px] font-medium text-[#111315]">
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements / Direct Actions */}
        <div className="border border-[#E3E1DA] bg-white p-5 sm:p-6 lg:col-span-5">
          <h2 className="text-[17px] font-bold text-[#111315]">Updates</h2>
          <div className="mt-3 space-y-2.5">
            {readyToApproveCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("products", "Ready for approval")}
                className="flex w-full cursor-pointer items-center justify-between border border-[#D6DDD8] bg-[#ECEFEA] px-4 py-3 text-left transition-colors hover:bg-[#DFE5E1]"
              >
                <span className="text-[14px] font-semibold text-[#2C3E35]">
                  {readyToApproveCount} listing ready for approval
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#2C3E35]"
                  aria-hidden="true"
                />
              </button>
            )}
            {actionRequiredCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("products", "Action required")}
                className="flex w-full cursor-pointer items-center justify-between border border-[#EED9C7] bg-[#FDF4EC] px-4 py-3 text-left transition-colors hover:bg-[#FAEBDD]"
              >
                <span className="text-[14px] font-semibold text-[#8A4414]">
                  {actionRequiredCount} item needs action
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[#8A4414]"
                  aria-hidden="true"
                />
              </button>
            )}
            <div className="border border-[#E3E1DA] bg-[#FAF9F6] px-4 py-3">
              <p className="text-[13.5px] text-[#5A5D65]">
                Matching barcodes link to Ample&rsquo;s centralised catalogue
                automatically.
              </p>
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
            <span>All ({products.length})</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {statusCounts.map((item) => (
            <button
              key={item.status}
              type="button"
              onClick={() => onNavigate("products", item.status)}
              className="flex min-h-[72px] cursor-pointer items-center justify-between gap-2 border border-[#E3E1DA] bg-white px-3 py-3 text-left transition-colors hover:border-[#2C3E35] hover:bg-[#F5F7F5] sm:px-3.5"
            >
              <span
                className={`truncate border px-1.5 py-0.5 text-[10.5px] font-semibold sm:px-2 sm:text-[11px] ${item.badgeClass}`}
              >
                {item.status}
              </span>
              <span className="shrink-0 text-[18px] font-bold text-[#111315] sm:text-[20px]">
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

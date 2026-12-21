export const CUSTOMER_API_BASE =
  process.env.NEXT_PUBLIC_CUSTOMER_API_BASE_URL ??
  "https://api.frs.ample.black/api/v1/customer";

export const CUSTOMER_SESSION_KEY = "ample-customer-session";

export interface CustomerSellerProfile {
  name: string;
  storeName: string;
  avatarUrl: string | null;
  sellerId: string;
  asrId: string;
  invitationVerified: boolean;
  businessStatus: string;
  email: string;
  phone: string;
}

export interface CustomerAuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  refreshExpiresAt: number;
  seller: CustomerSellerProfile;
}

export class CustomerApiError extends Error {
  statusCode: number;
  code: string;
  retryAfterSeconds?: number;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function getCustomerSession(): CustomerAuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CUSTOMER_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomerAuthSession;
    if (!parsed.accessToken || !parsed.refreshToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCustomerSession(session: CustomerAuthSession): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("ample-customer-session-changed"));
}

export function clearCustomerSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CUSTOMER_SESSION_KEY);
  window.dispatchEvent(new Event("ample-customer-session-changed"));
}

export function getCustomerAccessTokenRemainingSeconds(): number {
  const ses = getCustomerSession();
  if (!ses) return 0;
  return Math.max(0, Math.floor((ses.expiresAt - Date.now()) / 1000));
}

async function parseResponse<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    error?: { code?: string; message?: string };
  };
  if (!res.ok) {
    const retryAfter = res.headers.get("Retry-After");
    throw new CustomerApiError(
      res.status,
      json.error?.code ?? "REQUEST_FAILED",
      json.error?.message ?? "Request failed.",
      retryAfter ? Number.parseInt(retryAfter, 10) : undefined
    );
  }
  return json.data as T;
}

let refreshPromise: Promise<CustomerAuthSession | null> | null = null;

export async function refreshCustomerSession(): Promise<CustomerAuthSession | null> {
  if (refreshPromise) return refreshPromise;
  const current = getCustomerSession();
  if (!current?.refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${CUSTOMER_API_BASE}/auth/refresh`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken: current.refreshToken }),
      });
      if (!res.ok) {
        clearCustomerSession();
        return null;
      }
      const data = await parseResponse<{
        accessToken: string;
        refreshToken: string;
        expiresIn: number;
        refreshExpiresIn: number;
      }>(res);
      const updated: CustomerAuthSession = {
        ...current,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresAt: Date.now() + data.expiresIn * 1000,
        refreshExpiresAt: Date.now() + data.refreshExpiresIn * 1000,
      };
      saveCustomerSession(updated);
      return updated;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function customerFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  let ses = getCustomerSession();
  if (ses && ses.expiresAt - Date.now() < 15_000) {
    ses = await refreshCustomerSession();
  }

  const doFetch = async (token?: string) => {
    const headers = new Headers(init.headers);
    if (!headers.has("Accept")) headers.set("Accept", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(`${CUSTOMER_API_BASE}${path}`, { ...init, headers });
  };

  let res = await doFetch(ses?.accessToken);
  if (res.status === 401 && ses?.refreshToken) {
    const refreshed = await refreshCustomerSession();
    if (refreshed) {
      res = await doFetch(refreshed.accessToken);
    }
  }
  return parseResponse<T>(res);
}

// ─── Invitation & OTP Authentication ──────────────────────────────────────────

export interface InvitationLookupResult {
  profile: {
    name: string;
    storeName: string;
    avatarUrl: string | null;
  };
  lookupToken: string;
  expiresIn: number;
  pinConfigured?: boolean;
}

export async function lookupInvitation(
  asrId: string
): Promise<InvitationLookupResult> {
  const res = await fetch(`${CUSTOMER_API_BASE}/invitations/lookup`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ asrId: asrId.trim().toUpperCase() }),
  });
  return parseResponse<InvitationLookupResult>(res);
}

export interface OtpChallengeResult {
  challengeId: string;
  delivery: string;
  expiresIn: number;
  resendAfter: number;
}

export async function requestOtp(
  lookupToken: string
): Promise<OtpChallengeResult> {
  const res = await fetch(`${CUSTOMER_API_BASE}/auth/otp/request`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lookupToken }),
  });
  return parseResponse<OtpChallengeResult>(res);
}

export async function resendOtp(
  challengeId: string
): Promise<OtpChallengeResult> {
  const res = await fetch(`${CUSTOMER_API_BASE}/auth/otp/resend`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ challengeId }),
  });
  return parseResponse<OtpChallengeResult>(res);
}

export async function verifyOtp(
  challengeId: string,
  otp: string
): Promise<CustomerAuthSession> {
  const res = await fetch(`${CUSTOMER_API_BASE}/auth/otp/verify`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ challengeId, otp }),
  });
  const data = await parseResponse<{
    tokenType: string;
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    refreshExpiresIn: number;
    seller: CustomerSellerProfile;
  }>(res);

  const session: CustomerAuthSession = {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresAt: Date.now() + data.expiresIn * 1000,
    refreshExpiresAt: Date.now() + data.refreshExpiresIn * 1000,
    seller: data.seller,
  };
  saveCustomerSession(session);
  return session;
}

export async function verifyCustomerPin(
  lookupToken: string,
  pin: string
): Promise<{ session: CustomerAuthSession; pinConfigured: boolean }> {
  const res = await fetch(`${CUSTOMER_API_BASE}/auth/pin/verify`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lookupToken, pin }),
  });
  const data = await parseResponse<{
    tokenType: string;
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    refreshExpiresIn: number;
    pinConfigured: boolean;
    seller: CustomerSellerProfile;
  }>(res);

  const session: CustomerAuthSession = {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresAt: Date.now() + data.expiresIn * 1000,
    refreshExpiresAt: Date.now() + data.refreshExpiresIn * 1000,
    seller: data.seller,
  };
  saveCustomerSession(session);
  return { session, pinConfigured: data.pinConfigured };
}

export async function setCustomerPin(
  pin: string
): Promise<{ pinConfigured: boolean }> {
  return customerFetch("/auth/pin/set", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
}

export async function resetCustomerPin(
  lookupToken: string,
  identifier: string
): Promise<{ pinConfigured: boolean; resetToDefault: boolean }> {
  const res = await fetch(`${CUSTOMER_API_BASE}/auth/pin/reset`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lookupToken, identifier }),
  });
  return parseResponse<{ pinConfigured: boolean; resetToDefault: boolean }>(res);
}

export async function logoutCustomerSession(): Promise<void> {
  const ses = getCustomerSession();
  clearCustomerSession();
  if (!ses?.refreshToken) return;
  try {
    await fetch(`${CUSTOMER_API_BASE}/auth/logout`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken: ses.refreshToken }),
    });
  } catch {
    // Ignore network errors on logout
  }
}

export interface CustomerDashboardData {
  storeName: string;
  asrId: string;
  onboarding: {
    percent: number;
    steps: Array<{
      key: string;
      label: string;
      complete: boolean;
    }>;
  };
  updates: Array<{
    status: string;
    count: number;
    message: string;
  }>;
  notice: string;
  productStatus: {
    all: number;
    draft: number;
    submitted: number;
    under_review: number;
    action_required: number;
    in_preparation: number;
    ready_for_approval: number;
    launch_ready: number;
    live: number;
  };
}

export async function getCustomerMe(): Promise<CustomerSellerProfile> {
  const me = await customerFetch<CustomerSellerProfile>("/me");
  const current = getCustomerSession();
  if (current) {
    saveCustomerSession({ ...current, seller: me });
  }
  return me;
}

export async function getCustomerDashboard(): Promise<CustomerDashboardData> {
  return customerFetch<CustomerDashboardData>("/dashboard");
}

// ─── My Business ──────────────────────────────────────────────────────────────

export interface CustomerBusinessPhoto {
  id: string;
  url: string;
}

export interface CustomerBusinessDocument {
  id: string;
  type: string;
  status: string;
  fileName: string | null;
  url: string | null;
  reviewNote: string | null;
}

export interface CustomerBusinessData {
  businessName: string;
  ownerName: string;
  businessCategory: string | null;
  contactPhone: string;
  contactEmail: string;
  storeAddress: string;
  coordinates: { latitude: number; longitude: number } | null;
  operatingHours: string | null;
  pickupInformation: string | null;
  asrId: string;
  status: string;
  detailsComplete: boolean;
  photos: CustomerBusinessPhoto[];
  documents: CustomerBusinessDocument[];
}

export async function getCustomerBusiness(): Promise<CustomerBusinessData> {
  return customerFetch<CustomerBusinessData>("/business");
}

export async function updateCustomerBusiness(payload: {
  businessName?: string;
  ownerName?: string;
  businessCategory?: string | null;
  contactPhone?: string;
  contactEmail?: string;
  storeAddress?: string;
  coordinates?: { latitude: number; longitude: number } | null;
  operatingHours?: string | null;
  pickupInformation?: string | null;
}): Promise<CustomerBusinessData> {
  return customerFetch<CustomerBusinessData>("/business", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function uploadCustomerStorePhoto(
  file: File
): Promise<CustomerBusinessPhoto> {
  const fd = new FormData();
  fd.append("file", file);
  return customerFetch<CustomerBusinessPhoto>("/business/photos", {
    method: "POST",
    body: fd,
  });
}

export async function deleteCustomerStorePhoto(
  storePhotoId: string
): Promise<{ id: string; removed: boolean }> {
  return customerFetch<{ id: string; removed: boolean }>(
    `/business/photos/${encodeURIComponent(storePhotoId)}`,
    { method: "DELETE" }
  );
}

export async function uploadCustomerBusinessDocument(
  documentId: string,
  file: File
): Promise<CustomerBusinessDocument> {
  const fd = new FormData();
  fd.append("file", file);
  return customerFetch<CustomerBusinessDocument>(
    `/business/documents/${encodeURIComponent(documentId)}`,
    {
      method: "PUT",
      body: fd,
    }
  );
}

// ─── 07. Categories ───────────────────────────────────────────────────────────

export interface CustomerCategoryPreview {
  id: string;
  name: string;
  sellingPricePaise: number | null;
}

export interface CustomerCategoryItem {
  id: string;
  name: string;
  ampleCategory: string | null;
  productCount: number;
  preview: CustomerCategoryPreview[];
}

export async function listCustomerCategories(): Promise<CustomerCategoryItem[]> {
  const res = await customerFetch<{ items: CustomerCategoryItem[] }>("/categories");
  return res.items;
}

export async function createCustomerCategory(
  name: string
): Promise<CustomerCategoryItem> {
  return customerFetch<CustomerCategoryItem>("/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
}

export async function deleteCustomerCategory(
  categoryId: string
): Promise<{ id: string; removed: boolean }> {
  return customerFetch<{ id: string; removed: boolean }>(
    `/categories/${encodeURIComponent(categoryId)}`,
    { method: "DELETE" }
  );
}

// ─── 08–12. Products, Photos, Catalogue, Submission & Listing Approval ────────

export type CustomerProductApiStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "action_required"
  | "in_preparation"
  | "ready_for_approval"
  | "launch_ready"
  | "live";

export interface CustomerProductPhoto {
  id: string;
  url: string;
  slot:
    | "front"
    | "back"
    | "side"
    | "packaging"
    | "information_label"
    | "barcode"
    | "mrp_label";
}

export interface CustomerProductListItem {
  id: string;
  name: string;
  categoryIds: string[];
  brand: string | null;
  variant: string | null;
  barcode: string | null;
  sellingPricePaise: number | null;
  quantity: number;
  status: CustomerProductApiStatus;
  thumbnailUrl: string | null;
  catalogue: { id: string; sellerCount: number } | null;
  actionNote: string | null;
}

export interface CustomerProductDetail {
  id: string;
  status: CustomerProductApiStatus;
  name: string;
  categoryIds: string[];
  photos: CustomerProductPhoto[];
  captureCount: number;
  thumbnailUrl: string | null;
  brand: string | null;
  barcode: string | null;
  modelNumber: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  quantity: number;
  netWeightOrVolume: string | null;
  packedWeightGrams: number | null;
  packedWeightUnknown: boolean;
  dimensionsCm: { length?: number; width?: number; height?: number } | null;
  variant: string | null;
  expiryMonth: string | null;
  warranty: string | null;
  additionalInformation: string | null;
  catalogue: { id: string; sellerCount: number } | null;
  actionNote: string | null;
  requiredSlots?: string[];
}

export interface CustomerBarcodeCheckResult {
  matched: boolean;
  profile: {
    id: string;
    name: string;
    brand: string | null;
    modelNumber: string | null;
    sellerCount: number;
  } | null;
  ownProductId: string | null;
}

export interface CustomerPreparedListing {
  productId: string;
  revision: string;
  status: "ready_for_approval";
  title: string | null;
  description: string | null;
  images: Array<{ id: string; url: string }>;
  specifications: Record<string, string>;
  sellingPricePaise: number | null;
  quantity: number;
}

export async function listCustomerProducts(params?: {
  q?: string;
  categoryId?: string;
  status?: CustomerProductApiStatus;
  page?: number;
  limit?: number;
}): Promise<{
  items: CustomerProductListItem[];
  counts: Record<string, number>;
  page: number;
  limit: number;
  total: number;
}> {
  const sp = new URLSearchParams();
  if (params?.q) sp.set("q", params.q);
  if (params?.categoryId) sp.set("categoryId", params.categoryId);
  if (params?.status) sp.set("status", params.status);
  sp.set("page", String(params?.page ?? 1));
  sp.set("limit", String(params?.limit ?? 50));
  return customerFetch(`/products?${sp.toString()}`);
}

export async function createCustomerProductDraft(payload: {
  name?: string;
  categoryIds?: string[];
}): Promise<CustomerProductDetail> {
  return customerFetch<CustomerProductDetail>("/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function getCustomerProduct(
  productId: string
): Promise<CustomerProductDetail> {
  return customerFetch<CustomerProductDetail>(
    `/products/${encodeURIComponent(productId)}`
  );
}

export async function updateCustomerProduct(
  productId: string,
  payload: {
    name?: string;
    categoryIds?: string[];
    brand?: string | null;
    barcode?: string | null;
    modelNumber?: string | null;
    mrpPaise?: number | null;
    sellingPricePaise?: number | null;
    quantity?: number;
    netWeightOrVolume?: string | null;
    packedWeightGrams?: number | null;
    packedWeightUnknown?: boolean;
    dimensionsCm?: { length?: number; width?: number; height?: number } | null;
    variant?: string | null;
    expiryMonth?: string | null;
    warranty?: string | null;
    additionalInformation?: string | null;
  }
): Promise<CustomerProductDetail> {
  return customerFetch<CustomerProductDetail>(
    `/products/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export async function updateCustomerProductOffer(
  offerId: string,
  payload: { sellingPricePaise?: number; quantity?: number }
): Promise<{
  id: string;
  sellingPricePaise: number | null;
  quantity: number;
  status: CustomerProductApiStatus;
}> {
  return customerFetch(`/products/${encodeURIComponent(offerId)}/offer`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function deleteCustomerProduct(
  productId: string
): Promise<{ id: string; removed: boolean }> {
  return customerFetch(`/products/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
}

export async function uploadCustomerProductPhoto(
  productId: string,
  slot: CustomerProductPhoto["slot"],
  file: File
): Promise<CustomerProductPhoto> {
  const fd = new FormData();
  fd.append("slot", slot);
  fd.append("file", file);
  return customerFetch<CustomerProductPhoto>(
    `/products/${encodeURIComponent(productId)}/photos`,
    {
      method: "POST",
      body: fd,
    }
  );
}

export async function deleteCustomerProductPhoto(
  productId: string,
  photoId: string
): Promise<{ id: string; removed: boolean }> {
  return customerFetch(
    `/products/${encodeURIComponent(productId)}/photos/${encodeURIComponent(photoId)}`,
    { method: "DELETE" }
  );
}

export async function checkCustomerBarcode(
  barcode: string
): Promise<CustomerBarcodeCheckResult> {
  return customerFetch<CustomerBarcodeCheckResult>(
    `/catalogue/barcodes/${encodeURIComponent(barcode.trim())}`
  );
}

export async function submitCustomerProduct(productId: string): Promise<{
  id: string;
  status: CustomerProductApiStatus;
  catalogue: { id: string; sellerCount: number } | null;
  actionNote: string | null;
}> {
  return customerFetch(`/products/${encodeURIComponent(productId)}/submit`, {
    method: "POST",
  });
}

export async function previewCustomerPreparedListing(
  approvalId: string
): Promise<CustomerPreparedListing> {
  return customerFetch<CustomerPreparedListing>(
    `/products/${encodeURIComponent(approvalId)}/listing`
  );
}

export async function approveCustomerPreparedListing(
  approvalId: string,
  revision: string
): Promise<{
  id: string;
  status: CustomerProductApiStatus;
  approvedRevision: string;
}> {
  return customerFetch(
    `/products/${encodeURIComponent(approvalId)}/approve`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revision }),
    }
  );
}

export type PortalSection = "overview" | "business" | "categories" | "products";

export type ProductStatus =
  | "Draft"
  | "Submitted"
  | "Under review"
  | "Action required"
  | "In preparation"
  | "Ready for approval"
  | "Launch ready"
  | "Live";

export const PRODUCT_STATUS_META: Record<
  ProductStatus,
  { meaning: string; badgeClass: string }
> = {
  Draft: {
    meaning: "Product information is incomplete",
    badgeClass: "border-black/20 bg-neutral-100 text-black/75",
  },
  Submitted: {
    meaning: "Received by Ample",
    badgeClass: "border-blue-700/30 bg-blue-50 text-blue-800",
  },
  "Under review": {
    meaning: "Team is checking the product",
    badgeClass: "border-indigo-700/30 bg-indigo-50 text-indigo-800",
  },
  "Action required": {
    meaning: "Additional information is needed",
    badgeClass: "border-amber-600/40 bg-amber-50 text-amber-900",
  },
  "In preparation": {
    meaning: "Ample is creating the product profile",
    badgeClass: "border-violet-700/30 bg-violet-50 text-violet-800",
  },
  "Ready for approval": {
    meaning: "Seller can review the finished listing",
    badgeClass: "border-emerald-700/35 bg-emerald-50 text-emerald-900",
  },
  "Launch ready": {
    meaning: "Approved and awaiting launch",
    badgeClass: "border-teal-700/35 bg-teal-50 text-teal-900",
  },
  Live: {
    meaning: "Available to customers",
    badgeClass: "border-black bg-black text-white",
  },
};

export interface SellerCategory {
  id: string;
  name: string;
  mappedTo?: string;
}

export type CaptureSlotKey =
  | "front"
  | "back"
  | "side"
  | "packaging"
  | "infoLabel"
  | "barcode"
  | "mrpLabel";

export interface SellerProduct {
  id: string;
  name: string;
  categoryIds: string[];
  categoryId?: string;
  brand: string;
  barcode: string;
  modelNumber: string;
  mrp: string;
  sellingPrice: string;
  quantity: string;
  netWeight: string;
  packedWeight: string;
  packedWeightUnknown: boolean;
  dimensions: string;
  variant: string;
  expiryDate: string;
  warranty: string;
  additionalInfo: string;
  photos: Partial<Record<CaptureSlotKey, string[]>>;
  status: ProductStatus;
  actionNote?: string;
  centralisedProfile?: {
    officialTitle: string;
    otherSellersCount: number;
  };
  updatedAt: string;
}

export interface BusinessProfile {
  businessName: string;
  ownerName: string;
  businessCategory: string;
  phone: string;
  email: string;
  address: string;
  geolocation: string;
  operatingHours: string;
  pickupInstructions: string;
  verificationStatus: "Verified" | "Pending";
  storePhotos: string[];
  documents: {
    name: string;
    type: string;
    status: "Verified" | "Submitted" | "Missing";
  }[];
}

export const CENTRALISED_BARCODE_DIRECTORY: Record<
  string,
  { officialTitle: string; brand: string; otherSellersCount: number }
> = {
  "8806090924518": {
    officialTitle: "Samsung 25W Travel Adapter (USB-C Fast Charger)",
    brand: "Samsung",
    otherSellersCount: 3,
  },
  "8901030895214": {
    officialTitle: "Apple 20W USB-C Power Adapter",
    brand: "Apple",
    otherSellersCount: 2,
  },
};

export const AMPLE_INTERNAL_TASKS: readonly string[] = [
  "Professional product title",
  "Product description",
  "Product specifications",
  "Image cleaning and background removal",
  "Official category mapping",
  "Brand verification",
  "Barcode identification",
  "Variant grouping",
  "Search keywords",
  "Product highlights",
  "Packaging and shipping classification",
  "Required product disclosures",
  "Quality review",
  "Final product profile creation",
];

export const INITIAL_CATEGORIES: SellerCategory[] = [
  { id: "cat-1", name: "Smartphones", mappedTo: "Mobiles & Devices" },
  { id: "cat-2", name: "Chargers", mappedTo: "Power & Charging" },
  { id: "cat-3", name: "Earphones", mappedTo: "Personal Audio" },
  { id: "cat-4", name: "Smartwatches", mappedTo: "Wearables" },
  { id: "cat-5", name: "Mobile covers" },
];

export const INITIAL_PRODUCTS: SellerProduct[] = [
  {
    id: "prod-1",
    name: "Samsung 25W Travel Adapter",
    categoryIds: ["cat-2"],
    brand: "Samsung",
    barcode: "8806090924518",
    modelNumber: "EP-TA800NBEGIN",
    mrp: "1699",
    sellingPrice: "1199",
    quantity: "12",
    netWeight: "52g",
    packedWeight: "110g",
    packedWeightUnknown: false,
    dimensions: "9 × 5 × 3 cm",
    variant: "Black · USB-C",
    expiryDate: "",
    warranty: "6 months",
    additionalInfo: "",
    photos: {},
    status: "Live",
    centralisedProfile: {
      officialTitle: "Samsung 25W Travel Adapter (USB-C Fast Charger)",
      otherSellersCount: 3,
    },
    updatedAt: "Today",
  },
  {
    id: "prod-2",
    name: "Nothing Ear (a) Wireless Earbuds",
    categoryIds: ["cat-3"],
    brand: "Nothing",
    barcode: "6974434222199",
    modelNumber: "B162",
    mrp: "7999",
    sellingPrice: "6499",
    quantity: "6",
    netWeight: "49g",
    packedWeight: "180g",
    packedWeightUnknown: false,
    dimensions: "11 × 11 × 4 cm",
    variant: "Black",
    expiryDate: "",
    warranty: "1 year",
    additionalInfo: "",
    photos: {},
    status: "Ready for approval",
    updatedAt: "Yesterday",
  },
  {
    id: "prod-3",
    name: "Silicone MagSafe Case",
    categoryIds: ["cat-5"],
    brand: "",
    barcode: "",
    modelNumber: "",
    mrp: "999",
    sellingPrice: "599",
    quantity: "18",
    netWeight: "",
    packedWeight: "",
    packedWeightUnknown: true,
    dimensions: "",
    variant: "Matte Charcoal · iPhone 15",
    expiryDate: "",
    warranty: "",
    additionalInfo: "",
    photos: {},
    status: "Action required",
    actionNote: "Please upload a clearer back photograph of the packaging.",
    updatedAt: "2 days ago",
  },
  {
    id: "prod-4",
    name: "Ample Braided USB-C Cable 1.5m",
    categoryIds: ["cat-2"],
    brand: "Ample",
    barcode: "",
    modelNumber: "AMP-C15",
    mrp: "799",
    sellingPrice: "499",
    quantity: "25",
    netWeight: "35g",
    packedWeight: "80g",
    packedWeightUnknown: false,
    dimensions: "",
    variant: "Black · 1.5m",
    expiryDate: "",
    warranty: "1 year",
    additionalInfo: "",
    photos: {},
    status: "In preparation",
    updatedAt: "3 days ago",
  },
];

export const INITIAL_BUSINESS: BusinessProfile = {
  businessName: "Ample Black Studio",
  ownerName: "Ripun Basumatary",
  businessCategory: "Electronics & Curated Lifestyle",
  phone: "+91 98765 43210",
  email: "founder@ample.black",
  address: "GS Road, Christian Basti, Guwahati, Assam 781005",
  geolocation: "26.1538° N, 91.7745° E",
  operatingHours: "Mon – Sat · 10:00 AM – 8:30 PM",
  pickupInstructions: "Front counter pickup · Call 10 mins before arrival",
  verificationStatus: "Verified",
  storePhotos: ["/images/dark-store-setup.png", "/images/dark-catalogue.png"],
  documents: [
    { name: "GST Registration Certificate", type: "PDF", status: "Verified" },
    { name: "Owner PAN & Identity", type: "PDF", status: "Verified" },
    { name: "Shop Establishment License", type: "PDF", status: "Submitted" },
  ],
};

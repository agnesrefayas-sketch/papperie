export type UserRole =
  | "customer"
  | "super_admin"
  | "product_staff"
  | "order_staff"
  | "moderator";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  recipient: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
  isDefault: boolean;
}

export interface ThemePalette {
  bg: string;
  ink: string;
  accent: string;
  accentText: string;
}

export type ThemeArtworkKind =
  | "cottagecore"
  | "pastel_dream"
  | "dark_academia"
  | "minimalist"
  | "botanical"
  | "retro_vintage";

export interface Theme {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  palette: ThemePalette;
  artwork: ThemeArtworkKind;
  sortOrder: number;
  active: boolean;
}

export interface ProductType {
  id: string;
  name: string;
  slug: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  colorHex: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  reservedStock: number;
}

export interface ProductSpecs {
  paperWeight?: string;
  sheetCount?: string;
  dimensions?: string;
  material?: string;
  tipSize?: string;
}

export type ProductArtworkKind =
  | "notebook"
  | "stickers"
  | "washi"
  | "pen_set"
  | "planner"
  | "craft_kit";

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  specs: ProductSpecs;
  weightGrams: number;
  typeId: string;
  themeIds: string[];
  artwork: ProductArtworkKind;
  variants: ProductVariant[];
  status: "active" | "inactive";
  badge?: "baru" | "terlaris" | "diskon";
  soldCount: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
}

export interface BundleItem {
  productId: string;
  variantId: string;
  qty: number;
}

export interface Bundle {
  id: string;
  name: string;
  slug: string;
  description: string;
  themeIds: string[];
  bundlePrice: number;
  items: BundleItem[];
  isGiftSet: boolean;
  status: "active" | "inactive";
  soldCount: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
}

export type TargetType = "product" | "bundle";
export type ReviewStatus = "pending" | "approved" | "hidden";

export interface Review {
  id: string;
  userId: string;
  authorDisplay: string;
  orderId: string;
  orderItemId: string;
  targetType: TargetType;
  targetId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  mediaUrls: string[];
  status: ReviewStatus;
  helpfulUserIds: string[];
  reportedByUserIds: string[];
  adminReply?: {
    text: string;
    repliedAt: string;
    authorName: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface WishlistItem {
  id: string;
  targetType: TargetType;
  targetId: string;
  variantId?: string;
  addedAt: string;
}

export interface CartItem {
  id: string;
  targetType: TargetType;
  targetId: string;
  variantId?: string;
  qty: number;
}

export type OrderStatus =
  | "menunggu_pembayaran"
  | "dibayar"
  | "diproses"
  | "dikirim"
  | "selesai"
  | "dibatalkan"
  | "retur";

export type PaymentMethod =
  | "qris"
  | "va_bca"
  | "va_mandiri"
  | "ewallet_gopay"
  | "card";

export type PaymentStatus = "pending" | "paid" | "expired" | "refunded";

export interface OrderItemBundleContent {
  productName: string;
  variantName: string;
  qty: number;
}

export interface OrderItem {
  id: string;
  targetType: TargetType;
  targetId: string;
  variantId?: string;
  nameSnapshot: string;
  variantNameSnapshot?: string;
  priceSnapshot: number;
  qty: number;
  bundleContentsSnapshot?: OrderItemBundleContent[];
}

export interface ShippingAddressSnapshot {
  recipient: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  postalCode: string;
  fullAddress: string;
}

export interface PaymentInfo {
  method: PaymentMethod;
  gatewayRef: string;
  status: PaymentStatus;
  paidAt?: string;
  expiredAt: string;
}

export interface ShipmentInfo {
  courier: string;
  service: string;
  estimatedDays: string;
  cost: number;
  trackingNumber?: string;
  status: "pending" | "packed" | "in_transit" | "delivered";
  shippedAt?: string;
}

export interface ReturnRequest {
  reason: string;
  photoDataUrls: string[];
  status: "diajukan" | "disetujui" | "ditolak";
  requestedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  guestEmail?: string;
  guestPhone?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  voucherCode?: string;
  total: number;
  shippingAddress: ShippingAddressSnapshot;
  note?: string;
  giftCardMessage?: string;
  payment: PaymentInfo;
  shipment: ShipmentInfo;
  returnRequest?: ReturnRequest;
  createdAt: string;
  updatedAt: string;
}

export interface Voucher {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSpend: number;
  quota: number;
  usedCount: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
}

export interface PromoBanner {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  active: boolean;
}

export interface StockMovement {
  id: string;
  variantId: string;
  type: "reserve" | "release" | "deduct" | "restock" | "adjust";
  qty: number;
  reference: string;
  createdAt: string;
}

export interface AdminAuditLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  createdAt: string;
}

export interface ShippingOption {
  id: string;
  courier: string;
  service: string;
  estimatedDays: string;
  cost: number;
}

export interface PaperieStoreState {
  isSampleCatalog: boolean;
  currentUserId: string | null;
  users: User[];
  addresses: Address[];
  themes: Theme[];
  productTypes: ProductType[];
  products: Product[];
  bundles: Bundle[];
  reviews: Review[];
  wishlistsByUser: Record<string, WishlistItem[]>;
  guestWishlist: WishlistItem[];
  cartByOwner: Record<string, CartItem[]>;
  orders: Order[];
  vouchers: Voucher[];
  banners: PromoBanner[];
  stockMovements: StockMovement[];
  auditLogs: AdminAuditLog[];
}

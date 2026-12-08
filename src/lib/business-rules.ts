import type {
  Bundle,
  CartItem,
  Order,
  OrderItem,
  Product,
  ProductVariant,
  Review,
  ShippingOption,
  StockMovement,
  TargetType,
  Voucher,
  WishlistItem,
} from "./types";

const BLOCKED_REVIEW_TERMS = [
  "slot gacor",
  "judi online",
  "pinjol",
  "http://",
  "https://",
  "bit.ly",
];

export function formatRupiah(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `Rp ${safe.toLocaleString("id-ID")}`;
}

export function getAvailableStock(
  variant: Pick<ProductVariant, "stock" | "reservedStock">
): number {
  return Math.max(0, variant.stock - variant.reservedStock);
}

export function indexVariantsById(
  products: Product[]
): Map<string, { product: Product; variant: ProductVariant }> {
  const map = new Map<string, { product: Product; variant: ProductVariant }>();
  for (const product of products) {
    for (const variant of product.variants) {
      map.set(variant.id, { product, variant });
    }
  }
  return map;
}

/**
 * Available bundle stock equals the tightest bottleneck among its components
 * (PRD 7.3 FR-BND-05 & 11.3 #1). Inactive products zero out bundle stock.
 */
export function computeBundleStock(
  bundle: Bundle,
  variantIndex: Map<string, { product: Product; variant: ProductVariant }>
): number {
  if (bundle.status !== "active" || bundle.items.length === 0) {
    return 0;
  }
  let bottleneck = Infinity;
  for (const item of bundle.items) {
    if (item.qty <= 0) return 0;
    const entry = variantIndex.get(item.variantId);
    if (!entry || entry.product.status !== "active") {
      return 0;
    }
    const available = getAvailableStock(entry.variant);
    const possible = Math.floor(available / item.qty);
    bottleneck = Math.min(bottleneck, possible);
  }
  return Number.isFinite(bottleneck) ? Math.max(0, bottleneck) : 0;
}

export function computeBundleSavings(
  bundle: Pick<Bundle, "bundlePrice" | "items">,
  variantIndex: Map<string, { product: Product; variant: ProductVariant }>
): {
  normalTotal: number;
  bundlePrice: number;
  savingsAmount: number;
  savingsPercent: number;
  isValidDiscount: boolean;
} {
  let normalTotal = 0;
  for (const item of bundle.items) {
    const entry = variantIndex.get(item.variantId);
    if (entry) {
      normalTotal += entry.variant.price * item.qty;
    }
  }
  const savingsAmount = Math.max(0, normalTotal - bundle.bundlePrice);
  const savingsPercent =
    normalTotal > 0 ? Math.round((savingsAmount / normalTotal) * 100) : 0;

  return {
    normalTotal,
    bundlePrice: bundle.bundlePrice,
    savingsAmount,
    savingsPercent,
    isValidDiscount: normalTotal > 0 && bundle.bundlePrice < normalTotal,
  };
}

export function getProductPriceRange(product: Product): {
  min: number;
  max: number;
  compareAtMin?: number;
} {
  if (product.variants.length === 0) {
    return { min: 0, max: 0 };
  }
  let min = Infinity;
  let max = 0;
  let compareAtMin: number | undefined;
  for (const v of product.variants) {
    if (v.price < min) min = v.price;
    if (v.price > max) max = v.price;
    if (v.compareAtPrice && v.compareAtPrice > v.price) {
      compareAtMin =
        compareAtMin === undefined
          ? v.compareAtPrice
          : Math.min(compareAtMin, v.compareAtPrice);
    }
  }
  return { min: Number.isFinite(min) ? min : 0, max, compareAtMin };
}

export function getProductAvailableStock(product: Product): number {
  if (product.status !== "active") return 0;
  return product.variants.reduce((sum, v) => sum + getAvailableStock(v), 0);
}

export interface RatingSummary {
  average: number;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

/**
 * Only approved reviews count toward public product ratings (PRD 11.3 #4).
 */
export function recalculateTargetRating(
  reviews: Review[],
  targetType: TargetType,
  targetId: string
): RatingSummary {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  let sum = 0;
  let count = 0;

  for (const review of reviews) {
    if (
      review.status === "approved" &&
      review.targetType === targetType &&
      review.targetId === targetId
    ) {
      distribution[review.rating] += 1;
      sum += review.rating;
      count += 1;
    }
  }

  return {
    average: count > 0 ? Math.round((sum / count) * 10) / 10 : 0,
    count,
    distribution,
  };
}

export function containsBlockedReviewTerms(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_REVIEW_TERMS.some((term) => lower.includes(term));
}

export function canUserReviewOrderItem(
  order: Order,
  orderItemId: string,
  userId: string,
  existingReviews: Review[]
): { allowed: boolean; reason?: string } {
  if (!order.userId || order.userId !== userId) {
    return { allowed: false, reason: "Pesanan ini bukan milik akun Anda." };
  }
  if (order.status !== "selesai") {
    return {
      allowed: false,
      reason: "Ulasan hanya dapat dikirim setelah pesanan berstatus Selesai.",
    };
  }
  const orderItem = order.items.find((item) => item.id === orderItemId);
  if (!orderItem) {
    return { allowed: false, reason: "Item pesanan tidak ditemukan." };
  }
  const alreadyReviewed = existingReviews.some(
    (r) => r.orderItemId === orderItemId && r.userId === userId
  );
  if (alreadyReviewed) {
    return {
      allowed: false,
      reason: "Anda sudah mengirim ulasan untuk item pada pesanan ini.",
    };
  }
  return { allowed: true };
}

export function canEditReview(
  review: Review,
  userId: string,
  nowIso: string
): boolean {
  if (review.userId !== userId) return false;
  const elapsedMs =
    new Date(nowIso).getTime() - new Date(review.createdAt).getTime();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return elapsedMs >= 0 && elapsedMs <= sevenDaysMs;
}

export function validateVoucher(
  voucher: Voucher | undefined,
  subtotal: number,
  nowIso: string
): { valid: boolean; discount: number; error?: string } {
  if (!voucher || !voucher.active) {
    return { valid: false, discount: 0, error: "Kode voucher tidak ditemukan atau nonaktif." };
  }
  const now = new Date(nowIso).getTime();
  if (now < new Date(voucher.startsAt).getTime()) {
    return { valid: false, discount: 0, error: "Promo voucher belum dimulai." };
  }
  if (now > new Date(voucher.endsAt).getTime()) {
    return { valid: false, discount: 0, error: "Masa berlaku voucher sudah berakhir." };
  }
  if (voucher.usedCount >= voucher.quota) {
    return { valid: false, discount: 0, error: "Kuota penggunaan voucher sudah habis." };
  }
  if (subtotal < voucher.minSpend) {
    return {
      valid: false,
      discount: 0,
      error: `Minimum belanja untuk voucher ini adalah ${formatRupiah(voucher.minSpend)}.`,
    };
  }
  const rawDiscount =
    voucher.type === "percent"
      ? Math.round((subtotal * voucher.value) / 100)
      : voucher.value;
  return {
    valid: true,
    discount: Math.min(subtotal, Math.max(0, rawDiscount)),
  };
}

export function calculateShippingOptions(
  province: string,
  totalWeightGrams: number
): ShippingOption[] {
  const billableKg = Math.max(1, Math.ceil(totalWeightGrams / 1000));
  const normalized = province.trim().toLowerCase();

  let zoneMultiplier = 1.4;
  if (
    normalized.includes("jakarta") ||
    normalized.includes("jawa barat") ||
    normalized.includes("banten")
  ) {
    zoneMultiplier = 1.0;
  } else if (
    normalized.includes("jawa tengah") ||
    normalized.includes("yogyakarta") ||
    normalized.includes("jawa timur")
  ) {
    zoneMultiplier = 1.2;
  } else if (
    normalized.includes("papua") ||
    normalized.includes("maluku") ||
    normalized.includes("kalimantan") ||
    normalized.includes("sulawesi")
  ) {
    zoneMultiplier = 2.1;
  }

  const roundToThousand = (value: number) => Math.round(value / 1000) * 1000;

  return [
    {
      id: "jne-reg",
      courier: "JNE",
      service: "Reguler",
      estimatedDays: zoneMultiplier <= 1.2 ? "2-3 hari" : "4-6 hari",
      cost: roundToThousand(11000 * zoneMultiplier * billableKg),
    },
    {
      id: "sicepat-best",
      courier: "SiCepat",
      service: "BEST (Besok Sampai)",
      estimatedDays: zoneMultiplier <= 1.2 ? "1-2 hari" : "2-4 hari",
      cost: roundToThousand(17000 * zoneMultiplier * billableKg),
    },
    {
      id: "jnt-ez",
      courier: "J&T Express",
      service: "EZ",
      estimatedDays: zoneMultiplier <= 1.2 ? "2-3 hari" : "3-5 hari",
      cost: roundToThousand(12000 * zoneMultiplier * billableKg),
    },
  ];
}

export function mergeGuestWishlist(
  accountItems: WishlistItem[],
  guestItems: WishlistItem[]
): WishlistItem[] {
  const seen = new Set(
    accountItems.map(
      (i) => `${i.targetType}:${i.targetId}:${i.variantId ?? ""}`
    )
  );
  const merged = [...accountItems];
  for (const item of guestItems) {
    const key = `${item.targetType}:${item.targetId}:${item.variantId ?? ""}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(item);
    }
  }
  return merged;
}

export function computeCartWeightGrams(
  cartItems: CartItem[],
  products: Product[],
  bundles: Bundle[]
): number {
  const productById = new Map(products.map((p) => [p.id, p]));
  const bundleById = new Map(bundles.map((b) => [b.id, b]));
  let total = 0;

  for (const item of cartItems) {
    if (item.targetType === "product") {
      const product = productById.get(item.targetId);
      if (product) total += product.weightGrams * item.qty;
    } else {
      const bundle = bundleById.get(item.targetId);
      if (bundle) {
        for (const comp of bundle.items) {
          const p = productById.get(comp.productId);
          if (p) total += p.weightGrams * comp.qty * item.qty;
        }
      }
    }
  }
  return total;
}

/**
 * Expands product and bundle cart/order items into concrete variant quantities
 * so stock reservations and deductions are strictly atomic across shared SKUs.
 */
export function expandRequiredVariantQuantities(
  items: Pick<OrderItem, "targetType" | "targetId" | "variantId" | "qty">[],
  bundles: Bundle[]
): Map<string, number> {
  const bundleById = new Map(bundles.map((b) => [b.id, b]));
  const required = new Map<string, number>();

  for (const item of items) {
    if (item.targetType === "product") {
      if (!item.variantId) continue;
      required.set(
        item.variantId,
        (required.get(item.variantId) ?? 0) + item.qty
      );
    } else {
      const bundle = bundleById.get(item.targetId);
      if (!bundle) continue;
      for (const comp of bundle.items) {
        required.set(
          comp.variantId,
          (required.get(comp.variantId) ?? 0) + comp.qty * item.qty
        );
      }
    }
  }
  return required;
}

export function reserveStockForItems(
  products: Product[],
  bundles: Bundle[],
  items: Pick<OrderItem, "targetType" | "targetId" | "variantId" | "qty">[],
  orderNumber: string,
  nowIso: string
): {
  ok: boolean;
  error?: string;
  products: Product[];
  movements: StockMovement[];
} {
  const required = expandRequiredVariantQuantities(items, bundles);
  const variantIndex = indexVariantsById(products);

  for (const [variantId, qty] of required.entries()) {
    const entry = variantIndex.get(variantId);
    if (!entry || entry.product.status !== "active") {
      return {
        ok: false,
        error: "Salah satu produk sudah tidak tersedia.",
        products,
        movements: [],
      };
    }
    const available = getAvailableStock(entry.variant);
    if (available < qty) {
      return {
        ok: false,
        error: `Stok ${entry.product.name} (${entry.variant.name}) tersisa ${available}, tidak mencukupi untuk ${qty} unit.`,
        products,
        movements: [],
      };
    }
  }

  const movements: StockMovement[] = [];
  const nextProducts = products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const qty = required.get(variant.id);
      if (!qty) return variant;
      movements.push({
        id: `mov-${orderNumber}-${variant.id}-res`,
        variantId: variant.id,
        type: "reserve",
        qty,
        reference: orderNumber,
        createdAt: nowIso,
      });
      return {
        ...variant,
        reservedStock: variant.reservedStock + qty,
      };
    }),
  }));

  return { ok: true, products: nextProducts, movements };
}

export function applyOrderStockSettlement(
  products: Product[],
  bundles: Bundle[],
  order: Order,
  action: "release_reservation" | "commit_deduction",
  nowIso: string
): { products: Product[]; movements: StockMovement[] } {
  const required = expandRequiredVariantQuantities(order.items, bundles);
  const movements: StockMovement[] = [];

  const nextProducts = products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const qty = required.get(variant.id);
      if (!qty) return variant;

      if (action === "release_reservation") {
        const released = Math.min(variant.reservedStock, qty);
        if (released > 0) {
          movements.push({
            id: `mov-${order.orderNumber}-${variant.id}-rel-${Date.now()}`,
            variantId: variant.id,
            type: "release",
            qty: released,
            reference: order.orderNumber,
            createdAt: nowIso,
          });
        }
        return {
          ...variant,
          reservedStock: Math.max(0, variant.reservedStock - qty),
        };
      }

      const reservedToClear = Math.min(variant.reservedStock, qty);
      movements.push({
        id: `mov-${order.orderNumber}-${variant.id}-ded-${Date.now()}`,
        variantId: variant.id,
        type: "deduct",
        qty,
        reference: order.orderNumber,
        createdAt: nowIso,
      });
      return {
        ...variant,
        stock: Math.max(0, variant.stock - qty),
        reservedStock: Math.max(0, variant.reservedStock - reservedToClear),
      };
    }),
  }));

  return { products: nextProducts, movements };
}

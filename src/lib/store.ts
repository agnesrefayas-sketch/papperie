import {
  applyOrderStockSettlement,
  calculateShippingOptions,
  canEditReview,
  canUserReviewOrderItem,
  computeBundleSavings,
  computeCartWeightGrams,
  containsBlockedReviewTerms,
  getAvailableStock,
  indexVariantsById,
  mergeGuestWishlist,
  recalculateTargetRating,
  reserveStockForItems,
  validateVoucher,
} from "./business-rules";
import { createInitialStoreState } from "./seed-data";
import type {
  Address,
  AdminAuditLog,
  Bundle,
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  PaperieStoreState,
  PaymentMethod,
  Product,
  PromoBanner,
  Review,
  ShippingAddressSnapshot,
  ShippingOption,
  StockMovement,
  TargetType,
  Theme,
  User,
  UserRole,
  Voucher,
  WishlistItem,
} from "./types";

const STORAGE_KEY = "paperie.prototype.store.v1";

function nowIso(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function getCartOwnerKey(state: PaperieStoreState): string {
  return state.currentUserId ?? "guest";
}

function addAuditEntry(
  state: PaperieStoreState,
  action: string,
  target: string
): AdminAuditLog[] {
  const actor = state.users.find((u) => u.id === state.currentUserId);
  const entry: AdminAuditLog = {
    id: makeId("log"),
    actorName: actor?.name ?? "Admin",
    actorRole: actor?.role ?? "super_admin",
    action,
    target,
    createdAt: nowIso(),
  };
  return [entry, ...state.auditLogs].slice(0, 100);
}

function syncAllTargetRatings(state: PaperieStoreState): PaperieStoreState {
  const products = state.products.map((product) => {
    const summary = recalculateTargetRating(state.reviews, "product", product.id);
    return {
      ...product,
      ratingAvg: summary.average,
      ratingCount: summary.count,
    };
  });
  const bundles = state.bundles.map((bundle) => {
    const summary = recalculateTargetRating(state.reviews, "bundle", bundle.id);
    return {
      ...bundle,
      ratingAvg: summary.average,
      ratingCount: summary.count,
    };
  });
  return { ...state, products, bundles };
}

export function expireOverdueOrdersInState(
  state: PaperieStoreState,
  referenceIso = nowIso()
): PaperieStoreState {
  const nowMs = new Date(referenceIso).getTime();
  let nextState = state;
  let changed = false;

  for (const order of state.orders) {
    if (
      order.status === "menunggu_pembayaran" &&
      order.payment.status === "pending" &&
      new Date(order.payment.expiredAt).getTime() < nowMs
    ) {
      changed = true;
      const settlement = applyOrderStockSettlement(
        nextState.products,
        nextState.bundles,
        order,
        "release_reservation",
        referenceIso
      );
      nextState = {
        ...nextState,
        products: settlement.products,
        stockMovements: [...settlement.movements, ...nextState.stockMovements],
        orders: nextState.orders.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: "dibatalkan",
                payment: { ...o.payment, status: "expired" },
                updatedAt: referenceIso,
              }
            : o
        ),
      };
    }
  }

  return changed ? nextState : state;
}

export function loadStoreState(): PaperieStoreState {
  if (typeof window === "undefined") {
    return createInitialStoreState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialStoreState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as PaperieStoreState;
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.themes)) {
      const initial = createInitialStoreState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return expireOverdueOrdersInState(parsed);
  } catch {
    return createInitialStoreState();
  }
}

export function saveStoreState(state: PaperieStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in prototype mode
  }
}

export function resetStoreState(): PaperieStoreState {
  const fresh = createInitialStoreState();
  saveStoreState(fresh);
  return fresh;
}

export function getActiveWishlist(state: PaperieStoreState): WishlistItem[] {
  if (!state.currentUserId) {
    return state.guestWishlist;
  }
  return state.wishlistsByUser[state.currentUserId] ?? [];
}

export function getActiveCart(state: PaperieStoreState): CartItem[] {
  return state.cartByOwner[getCartOwnerKey(state)] ?? [];
}

export function loginUserInState(
  state: PaperieStoreState,
  userId: string
): PaperieStoreState {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return state;

  const existingWishlist = state.wishlistsByUser[user.id] ?? [];
  const mergedWishlist = mergeGuestWishlist(existingWishlist, state.guestWishlist);

  const guestCart = state.cartByOwner["guest"] ?? [];
  const userCart = [...(state.cartByOwner[user.id] ?? [])];
  for (const gItem of guestCart) {
    const match = userCart.find(
      (u) =>
        u.targetType === gItem.targetType &&
        u.targetId === gItem.targetId &&
        (u.variantId ?? "") === (gItem.variantId ?? "")
    );
    if (match) {
      match.qty += gItem.qty;
    } else {
      userCart.push(gItem);
    }
  }

  return {
    ...state,
    currentUserId: user.id,
    guestWishlist: [],
    wishlistsByUser: {
      ...state.wishlistsByUser,
      [user.id]: mergedWishlist,
    },
    cartByOwner: {
      ...state.cartByOwner,
      guest: [],
      [user.id]: userCart,
    },
  };
}

export function registerCustomerInState(
  state: PaperieStoreState,
  input: { name: string; email: string; phone: string }
): { ok: true; state: PaperieStoreState; user: User } | { ok: false; error: string } {
  const email = input.email.trim().toLowerCase();
  if (!input.name.trim() || !email.includes("@")) {
    return { ok: false, error: "Nama lengkap dan email valid wajib diisi." };
  }
  if (state.users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: "Email tersebut sudah terdaftar." };
  }
  const user: User = {
    id: makeId("user"),
    name: input.name.trim(),
    email,
    phone: input.phone.trim() || "-",
    role: "customer",
    createdAt: nowIso(),
  };
  const next = loginUserInState(
    { ...state, users: [...state.users, user] },
    user.id
  );
  return { ok: true, state: next, user };
}

export function logoutInState(state: PaperieStoreState): PaperieStoreState {
  return { ...state, currentUserId: null };
}

export function toggleWishlistInState(
  state: PaperieStoreState,
  targetType: TargetType,
  targetId: string,
  variantId?: string
): { state: PaperieStoreState; added: boolean } {
  const current = getActiveWishlist(state);
  const existingIdx = current.findIndex(
    (item) =>
      item.targetType === targetType &&
      item.targetId === targetId &&
      (item.variantId ?? "") === (variantId ?? "")
  );

  let updated: WishlistItem[];
  let added: boolean;
  if (existingIdx >= 0) {
    updated = current.filter((_, idx) => idx !== existingIdx);
    added = false;
  } else {
    updated = [
      {
        id: makeId("wsh"),
        targetType,
        targetId,
        variantId,
        addedAt: nowIso(),
      },
      ...current,
    ];
    added = true;
  }

  if (!state.currentUserId) {
    return { state: { ...state, guestWishlist: updated }, added };
  }
  return {
    state: {
      ...state,
      wishlistsByUser: {
        ...state.wishlistsByUser,
        [state.currentUserId]: updated,
      },
    },
    added,
  };
}

export function addToCartInState(
  state: PaperieStoreState,
  input: {
    targetType: TargetType;
    targetId: string;
    variantId?: string;
    qty: number;
  }
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  const qtyToAdd = Math.max(1, Math.floor(input.qty));
  const ownerKey = getCartOwnerKey(state);
  const currentCart = getActiveCart(state);

  const existing = currentCart.find(
    (item) =>
      item.targetType === input.targetType &&
      item.targetId === input.targetId &&
      (item.variantId ?? "") === (input.variantId ?? "")
  );
  const desiredQty = (existing?.qty ?? 0) + qtyToAdd;

  const check = reserveStockForItems(
    state.products,
    state.bundles,
    [
      {
        targetType: input.targetType,
        targetId: input.targetId,
        variantId: input.variantId,
        qty: desiredQty,
      },
    ],
    "CART-CHECK",
    nowIso()
  );

  if (!check.ok) {
    return { ok: false, error: check.error ?? "Stok tidak mencukupi." };
  }

  const nextCart = existing
    ? currentCart.map((c) => (c.id === existing.id ? { ...c, qty: desiredQty } : c))
    : [
        ...currentCart,
        {
          id: makeId("crt"),
          targetType: input.targetType,
          targetId: input.targetId,
          variantId: input.variantId,
          qty: desiredQty,
        },
      ];

  return {
    ok: true,
    state: {
      ...state,
      cartByOwner: { ...state.cartByOwner, [ownerKey]: nextCart },
    },
  };
}

export function updateCartQtyInState(
  state: PaperieStoreState,
  cartItemId: string,
  nextQty: number
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  const ownerKey = getCartOwnerKey(state);
  const currentCart = getActiveCart(state);
  const target = currentCart.find((c) => c.id === cartItemId);
  if (!target) {
    return { ok: false, error: "Item keranjang tidak ditemukan." };
  }

  if (nextQty <= 0) {
    return {
      ok: true,
      state: {
        ...state,
        cartByOwner: {
          ...state.cartByOwner,
          [ownerKey]: currentCart.filter((c) => c.id !== cartItemId),
        },
      },
    };
  }

  const check = reserveStockForItems(
    state.products,
    state.bundles,
    [{ ...target, qty: nextQty }],
    "CART-QTY",
    nowIso()
  );
  if (!check.ok) {
    return { ok: false, error: check.error ?? "Melebihi stok tersedia." };
  }

  return {
    ok: true,
    state: {
      ...state,
      cartByOwner: {
        ...state.cartByOwner,
        [ownerKey]: currentCart.map((c) =>
          c.id === cartItemId ? { ...c, qty: nextQty } : c
        ),
      },
    },
  };
}

export function saveCartItemForLaterInState(
  state: PaperieStoreState,
  cartItemId: string
): PaperieStoreState {
  const ownerKey = getCartOwnerKey(state);
  const currentCart = getActiveCart(state);
  const target = currentCart.find((c) => c.id === cartItemId);
  if (!target) return state;

  const wishlist = getActiveWishlist(state);
  const exists = wishlist.some(
    (w) =>
      w.targetType === target.targetType &&
      w.targetId === target.targetId &&
      (w.variantId ?? "") === (target.variantId ?? "")
  );

  let nextState = state;
  if (!exists) {
    nextState = toggleWishlistInState(
      state,
      target.targetType,
      target.targetId,
      target.variantId
    ).state;
  }

  return {
    ...nextState,
    cartByOwner: {
      ...nextState.cartByOwner,
      [ownerKey]: currentCart.filter((c) => c.id !== cartItemId),
    },
  };
}

export function checkoutOrderInState(
  state: PaperieStoreState,
  input: {
    address: ShippingAddressSnapshot;
    guestEmail?: string;
    guestPhone?: string;
    shippingOption: ShippingOption;
    paymentMethod: PaymentMethod;
    voucherCode?: string;
    note?: string;
    giftCardMessage?: string;
  }
): { ok: true; state: PaperieStoreState; order: Order } | { ok: false; error: string } {
  const cart = getActiveCart(state);
  if (cart.length === 0) {
    return { ok: false, error: "Keranjang Anda masih kosong." };
  }
  if (!state.currentUserId) {
    if (!input.guestEmail?.includes("@") || !input.guestPhone?.trim()) {
      return {
        ok: false,
        error: "Untuk checkout tamu, email dan nomor telepon aktif wajib diisi.",
      };
    }
  }

  const timestamp = nowIso();
  const orderNumber = `PPR-${timestamp.slice(0, 10).replace(/-/g, "")}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const variantIndex = indexVariantsById(state.products);
  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  for (const item of cart) {
    if (item.targetType === "product") {
      const entry = item.variantId ? variantIndex.get(item.variantId) : undefined;
      if (!entry || entry.product.status !== "active") {
        return { ok: false, error: "Produk di keranjang tidak tersedia." };
      }
      subtotal += entry.variant.price * item.qty;
      orderItems.push({
        id: makeId("oi"),
        targetType: "product",
        targetId: entry.product.id,
        variantId: entry.variant.id,
        nameSnapshot: entry.product.name,
        variantNameSnapshot: entry.variant.name,
        priceSnapshot: entry.variant.price,
        qty: item.qty,
      });
    } else {
      const bundle = state.bundles.find((b) => b.id === item.targetId);
      if (!bundle || bundle.status !== "active") {
        return { ok: false, error: "Bundle di keranjang tidak tersedia." };
      }
      subtotal += bundle.bundlePrice * item.qty;
      orderItems.push({
        id: makeId("oi"),
        targetType: "bundle",
        targetId: bundle.id,
        nameSnapshot: bundle.name,
        priceSnapshot: bundle.bundlePrice,
        qty: item.qty,
        bundleContentsSnapshot: bundle.items.map((bi) => {
          const entry = variantIndex.get(bi.variantId);
          return {
            productName: entry?.product.name ?? "Produk",
            variantName: entry?.variant.name ?? "-",
            qty: bi.qty,
          };
        }),
      });
    }
  }

  let discount = 0;
  let appliedVoucherId: string | undefined;
  let appliedVoucherCode: string | undefined;
  if (input.voucherCode?.trim()) {
    const code = input.voucherCode.trim().toUpperCase();
    const voucher = state.vouchers.find((v) => v.code.toUpperCase() === code);
    const vCheck = validateVoucher(voucher, subtotal, timestamp);
    if (!vCheck.valid) {
      return { ok: false, error: vCheck.error ?? "Voucher tidak valid." };
    }
    discount = vCheck.discount;
    appliedVoucherId = voucher?.id;
    appliedVoucherCode = voucher?.code;
  }

  const reservation = reserveStockForItems(
    state.products,
    state.bundles,
    orderItems,
    orderNumber,
    timestamp
  );
  if (!reservation.ok) {
    return { ok: false, error: reservation.error ?? "Stok tidak mencukupi." };
  }

  const expiredAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const total = Math.max(0, subtotal - discount + input.shippingOption.cost);

  const order: Order = {
    id: makeId("ord"),
    orderNumber,
    userId: state.currentUserId ?? undefined,
    guestEmail: state.currentUserId ? undefined : input.guestEmail?.trim(),
    guestPhone: state.currentUserId ? undefined : input.guestPhone?.trim(),
    status: "menunggu_pembayaran",
    items: orderItems,
    subtotal,
    shippingCost: input.shippingOption.cost,
    discount,
    voucherCode: appliedVoucherCode,
    total,
    shippingAddress: input.address,
    note: input.note?.trim() || undefined,
    giftCardMessage: input.giftCardMessage?.trim() || undefined,
    payment: {
      method: input.paymentMethod,
      gatewayRef: `SIM-${input.paymentMethod.toUpperCase()}-${orderNumber.slice(-4)}`,
      status: "pending",
      expiredAt,
    },
    shipment: {
      courier: input.shippingOption.courier,
      service: input.shippingOption.service,
      estimatedDays: input.shippingOption.estimatedDays,
      cost: input.shippingOption.cost,
      status: "pending",
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const ownerKey = getCartOwnerKey(state);
  const nextVouchers = appliedVoucherId
    ? state.vouchers.map((v) =>
        v.id === appliedVoucherId ? { ...v, usedCount: v.usedCount + 1 } : v
      )
    : state.vouchers;

  return {
    ok: true,
    order,
    state: {
      ...state,
      products: reservation.products,
      stockMovements: [...reservation.movements, ...state.stockMovements],
      orders: [order, ...state.orders],
      vouchers: nextVouchers,
      cartByOwner: { ...state.cartByOwner, [ownerKey]: [] },
    },
  };
}

export function simulatePaymentWebhookInState(
  state: PaperieStoreState,
  orderId: string,
  outcome: "paid" | "expired"
): PaperieStoreState {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return state;

  // Idempotent guard: already settled payment does not mutate stock twice
  if (order.payment.status === "paid" || order.status === "dibatalkan") {
    return state;
  }

  const timestamp = nowIso();
  if (outcome === "paid") {
    const settled = applyOrderStockSettlement(
      state.products,
      state.bundles,
      order,
      "commit_deduction",
      timestamp
    );

    const qtyByProduct = new Map<string, number>();
    const qtyByBundle = new Map<string, number>();
    for (const item of order.items) {
      if (item.targetType === "product") {
        qtyByProduct.set(
          item.targetId,
          (qtyByProduct.get(item.targetId) ?? 0) + item.qty
        );
      } else {
        qtyByBundle.set(
          item.targetId,
          (qtyByBundle.get(item.targetId) ?? 0) + item.qty
        );
      }
    }

    return {
      ...state,
      products: settled.products.map((p) => ({
        ...p,
        soldCount: p.soldCount + (qtyByProduct.get(p.id) ?? 0),
      })),
      bundles: state.bundles.map((b) => ({
        ...b,
        soldCount: b.soldCount + (qtyByBundle.get(b.id) ?? 0),
      })),
      stockMovements: [...settled.movements, ...state.stockMovements],
      orders: state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "dibayar",
              payment: { ...o.payment, status: "paid", paidAt: timestamp },
              updatedAt: timestamp,
            }
          : o
      ),
    };
  }

  const released = applyOrderStockSettlement(
    state.products,
    state.bundles,
    order,
    "release_reservation",
    timestamp
  );
  return {
    ...state,
    products: released.products,
    stockMovements: [...released.movements, ...state.stockMovements],
    orders: state.orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: "dibatalkan",
            payment: { ...o.payment, status: "expired" },
            updatedAt: timestamp,
          }
        : o
    ),
  };
}

export function cancelOrderInState(
  state: PaperieStoreState,
  orderId: string
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return { ok: false, error: "Pesanan tidak ditemukan." };

  if (order.status !== "menunggu_pembayaran" && order.status !== "dibayar") {
    return {
      ok: false,
      error: "Pesanan yang sudah diproses atau dikirim tidak dapat dibatalkan langsung.",
    };
  }

  const timestamp = nowIso();
  if (order.status === "menunggu_pembayaran") {
    const released = applyOrderStockSettlement(
      state.products,
      state.bundles,
      order,
      "release_reservation",
      timestamp
    );
    return {
      ok: true,
      state: {
        ...state,
        products: released.products,
        stockMovements: [...released.movements, ...state.stockMovements],
        orders: state.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: "dibatalkan", updatedAt: timestamp }
            : o
        ),
      },
    };
  }

  // Refunded paid order before processing: restore deducted stock
  const requiredQtyByVariant = new Map<string, number>();
  const bundleById = new Map(state.bundles.map((b) => [b.id, b]));
  for (const item of order.items) {
    if (item.targetType === "product" && item.variantId) {
      requiredQtyByVariant.set(
        item.variantId,
        (requiredQtyByVariant.get(item.variantId) ?? 0) + item.qty
      );
    } else if (item.targetType === "bundle") {
      const b = bundleById.get(item.targetId);
      b?.items.forEach((bi) => {
        requiredQtyByVariant.set(
          bi.variantId,
          (requiredQtyByVariant.get(bi.variantId) ?? 0) + bi.qty * item.qty
        );
      });
    }
  }

  const movements: StockMovement[] = [];
  const nextProducts = state.products.map((p) => ({
    ...p,
    variants: p.variants.map((v) => {
      const q = requiredQtyByVariant.get(v.id);
      if (!q) return v;
      movements.push({
        id: makeId("mov"),
        variantId: v.id,
        type: "restock",
        qty: q,
        reference: order.orderNumber,
        createdAt: timestamp,
      });
      return { ...v, stock: v.stock + q };
    }),
  }));

  return {
    ok: true,
    state: {
      ...state,
      products: nextProducts,
      stockMovements: [...movements, ...state.stockMovements],
      orders: state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "dibatalkan",
              payment: { ...o.payment, status: "refunded" },
              updatedAt: timestamp,
            }
          : o
      ),
    },
  };
}

export function submitReviewInState(
  state: PaperieStoreState,
  input: {
    orderId: string;
    orderItemId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    text: string;
    mediaUrls: string[];
  }
): { ok: true; state: PaperieStoreState; review: Review } | { ok: false; error: string } {
  const userId = state.currentUserId;
  if (!userId) {
    return { ok: false, error: "Silakan masuk ke akun untuk mengirim ulasan." };
  }
  const user = state.users.find((u) => u.id === userId);
  const order = state.orders.find((o) => o.id === input.orderId);
  if (!user || !order) {
    return { ok: false, error: "Pesanan tidak ditemukan." };
  }

  const permission = canUserReviewOrderItem(
    order,
    input.orderItemId,
    userId,
    state.reviews
  );
  if (!permission.allowed) {
    return { ok: false, error: permission.reason ?? "Tidak dapat mengulas item ini." };
  }

  const trimmed = input.text.trim();
  if (trimmed.length > 0 && trimmed.length < 10) {
    return { ok: false, error: "Jika mengisi teks ulasan, minimal 10 karakter." };
  }
  if (containsBlockedReviewTerms(trimmed)) {
    return {
      ok: false,
      error: "Ulasan mengandung kata atau tautan terlarang.",
    };
  }
  if (input.mediaUrls.length > 3) {
    return { ok: false, error: "Maksimal 3 foto per ulasan." };
  }

  const orderItem = order.items.find((i) => i.id === input.orderItemId)!;
  const review: Review = {
    id: makeId("rev"),
    userId,
    authorDisplay: user.name.replace(/\s*\(.*?\)\s*/g, "").trim(),
    orderId: order.id,
    orderItemId: orderItem.id,
    targetType: orderItem.targetType,
    targetId: orderItem.targetId,
    rating: input.rating,
    text: trimmed,
    mediaUrls: input.mediaUrls,
    status: "pending",
    helpfulUserIds: [],
    reportedByUserIds: [],
    createdAt: nowIso(),
  };

  const nextState = syncAllTargetRatings({
    ...state,
    reviews: [review, ...state.reviews],
  });

  return { ok: true, state: nextState, review };
}

export function editOrDeleteReviewInState(
  state: PaperieStoreState,
  reviewId: string,
  action: { type: "edit"; rating: 1 | 2 | 3 | 4 | 5; text: string } | { type: "delete" }
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  const userId = state.currentUserId;
  const review = state.reviews.find((r) => r.id === reviewId);
  if (!userId || !review) {
    return { ok: false, error: "Ulasan tidak ditemukan." };
  }
  if (!canEditReview(review, userId, nowIso())) {
    return {
      ok: false,
      error: "Ulasan hanya dapat diubah atau dihapus maksimal 7 hari setelah dikirim.",
    };
  }

  if (action.type === "delete") {
    return {
      ok: true,
      state: syncAllTargetRatings({
        ...state,
        reviews: state.reviews.filter((r) => r.id !== reviewId),
      }),
    };
  }

  const trimmed = action.text.trim();
  if (trimmed.length > 0 && trimmed.length < 10) {
    return { ok: false, error: "Teks ulasan minimal 10 karakter." };
  }
  if (containsBlockedReviewTerms(trimmed)) {
    return { ok: false, error: "Ulasan mengandung kata terlarang." };
  }

  return {
    ok: true,
    state: syncAllTargetRatings({
      ...state,
      reviews: state.reviews.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              rating: action.rating,
              text: trimmed,
              updatedAt: nowIso(),
            }
          : r
      ),
    }),
  };
}

export function moderateReviewInState(
  state: PaperieStoreState,
  reviewId: string,
  action:
    | { type: "approve" }
    | { type: "hide" }
    | { type: "delete" }
    | { type: "reply"; text: string }
): PaperieStoreState {
  const actor = state.users.find((u) => u.id === state.currentUserId);
  let nextReviews = state.reviews;
  let auditAction = "";

  if (action.type === "delete") {
    nextReviews = state.reviews.filter((r) => r.id !== reviewId);
    auditAction = "Hapus ulasan";
  } else if (action.type === "approve") {
    nextReviews = state.reviews.map((r) =>
      r.id === reviewId ? { ...r, status: "approved" } : r
    );
    auditAction = "Setujui ulasan";
  } else if (action.type === "hide") {
    nextReviews = state.reviews.map((r) =>
      r.id === reviewId ? { ...r, status: "hidden" } : r
    );
    auditAction = "Sembunyikan ulasan";
  } else {
    nextReviews = state.reviews.map((r) =>
      r.id === reviewId
        ? {
            ...r,
            status: "approved",
            adminReply: {
              text: action.text.trim(),
              repliedAt: nowIso(),
              authorName: actor?.name.replace(/\s*\(.*?\)\s*/g, "") || "Tim Paperie",
            },
          }
        : r
    );
    auditAction = "Balas ulasan";
  }

  return syncAllTargetRatings({
    ...state,
    reviews: nextReviews,
    auditLogs: addAuditEntry(state, auditAction, reviewId),
  });
}

export function updateOrderStatusByAdminInState(
  state: PaperieStoreState,
  orderId: string,
  status: OrderStatus,
  trackingNumber?: string
): PaperieStoreState {
  const timestamp = nowIso();
  return {
    ...state,
    orders: state.orders.map((order) => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        status,
        shipment: {
          ...order.shipment,
          trackingNumber: trackingNumber?.trim() || order.shipment.trackingNumber,
          status:
            status === "dikirim"
              ? "in_transit"
              : status === "selesai"
                ? "delivered"
                : status === "diproses"
                  ? "packed"
                  : order.shipment.status,
          shippedAt:
            status === "dikirim" && !order.shipment.shippedAt
              ? timestamp
              : order.shipment.shippedAt,
        },
        updatedAt: timestamp,
      };
    }),
    auditLogs: addAuditEntry(state, `Ubah status pesanan ke ${status}`, orderId),
  };
}

export function saveAddressInState(
  state: PaperieStoreState,
  address: Omit<Address, "id" | "userId"> & { id?: string }
): PaperieStoreState {
  if (!state.currentUserId) return state;
  const userId = state.currentUserId;
  const id = address.id || makeId("addr");

  let nextAddresses = state.addresses.filter((a) => a.id !== id);
  if (address.isDefault) {
    nextAddresses = nextAddresses.map((a) =>
      a.userId === userId ? { ...a, isDefault: false } : a
    );
  }
  const saved: Address = { ...address, id, userId };
  return { ...state, addresses: [saved, ...nextAddresses] };
}

export function exportCatalogCsv(state: PaperieStoreState): string {
  const header = "sku,product_name,variant_name,price,stock,status";
  const rows: string[] = [header];
  for (const product of state.products) {
    for (const variant of product.variants) {
      rows.push(
        [
          variant.sku,
          `"${product.name.replace(/"/g, '""')}"`,
          `"${variant.name.replace(/"/g, '""')}"`,
          variant.price,
          variant.stock,
          product.status,
        ].join(",")
      );
    }
  }
  return rows.join("\n");
}

export {
  calculateShippingOptions,
  computeBundleSavings,
  computeCartWeightGrams,
  getAvailableStock,
  indexVariantsById,
};
export type {
  ShippingAddressSnapshot,
  PromoBanner,
  Theme,
  UserRole,
  Voucher,
};

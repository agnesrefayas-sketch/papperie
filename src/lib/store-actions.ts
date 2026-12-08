import {
  computeBundleSavings,
  indexVariantsById,
} from "./business-rules";
import {
  addToCartInState,
  getActiveWishlist,
  toggleWishlistInState,
} from "./store";
import type {
  AdminAuditLog,
  Bundle,
  Order,
  PaperieStoreState,
  Product,
  PromoBanner,
  ReturnRequest,
  StockMovement,
  Theme,
  Voucher,
} from "./types";

function nowIso(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function appendAudit(
  state: PaperieStoreState,
  action: string,
  target: string
): AdminAuditLog[] {
  const actor = state.users.find((u) => u.id === state.currentUserId);
  return [
    {
      id: makeId("log"),
      actorName: actor?.name ?? "Admin",
      actorRole: actor?.role ?? "super_admin",
      action,
      target,
      createdAt: nowIso(),
    },
    ...state.auditLogs,
  ].slice(0, 100);
}

export function moveWishlistToCartInState(
  state: PaperieStoreState,
  wishlistItemId: string,
  removeAfterMove = false
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  const list = getActiveWishlist(state);
  const item = list.find((w) => w.id === wishlistItemId);
  if (!item) {
    return { ok: false, error: "Item wishlist tidak ditemukan." };
  }

  let variantId = item.variantId;
  if (item.targetType === "product" && !variantId) {
    const prod = state.products.find((p) => p.id === item.targetId);
    variantId = prod?.variants[0]?.id;
  }

  const added = addToCartInState(state, {
    targetType: item.targetType,
    targetId: item.targetId,
    variantId,
    qty: 1,
  });
  if (!added.ok) return added;

  if (!removeAfterMove) return added;
  const toggled = toggleWishlistInState(
    added.state,
    item.targetType,
    item.targetId,
    item.variantId
  );
  return { ok: true, state: toggled.state };
}

export function toggleReviewHelpfulInState(
  state: PaperieStoreState,
  reviewId: string
): PaperieStoreState {
  const actorKey = state.currentUserId ?? "guest";
  return {
    ...state,
    reviews: state.reviews.map((r) => {
      if (r.id !== reviewId) return r;
      const already = r.helpfulUserIds.includes(actorKey);
      return {
        ...r,
        helpfulUserIds: already
          ? r.helpfulUserIds.filter((id) => id !== actorKey)
          : [...r.helpfulUserIds, actorKey],
      };
    }),
  };
}

export function reportReviewInState(
  state: PaperieStoreState,
  reviewId: string
): PaperieStoreState {
  const actorKey = state.currentUserId ?? "guest";
  return {
    ...state,
    reviews: state.reviews.map((r) => {
      if (r.id !== reviewId) return r;
      if (r.reportedByUserIds.includes(actorKey)) return r;
      return {
        ...r,
        reportedByUserIds: [...r.reportedByUserIds, actorKey],
      };
    }),
  };
}

export function markOrderCompletedInState(
  state: PaperieStoreState,
  orderId: string
): PaperieStoreState {
  const ts = nowIso();
  return {
    ...state,
    orders: state.orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: "selesai",
            shipment: { ...o.shipment, status: "delivered" },
            updatedAt: ts,
          }
        : o
    ),
  };
}

export function submitReturnRequestInState(
  state: PaperieStoreState,
  orderId: string,
  reason: string,
  photoDataUrls: string[]
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  if (!reason.trim()) {
    return { ok: false, error: "Alasan pengajuan retur wajib diisi." };
  }
  const ts = nowIso();
  const req: ReturnRequest = {
    reason: reason.trim(),
    photoDataUrls: photoDataUrls.slice(0, 3),
    status: "diajukan",
    requestedAt: ts,
  };
  return {
    ok: true,
    state: {
      ...state,
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: "retur", returnRequest: req, updatedAt: ts }
          : o
      ),
    },
  };
}

export function reorderFromOrderInState(
  state: PaperieStoreState,
  order: Order
): { ok: true; state: PaperieStoreState; addedCount: number } | { ok: false; error: string } {
  let current = state;
  let addedCount = 0;

  for (const item of order.items) {
    const res = addToCartInState(current, {
      targetType: item.targetType,
      targetId: item.targetId,
      variantId: item.variantId,
      qty: item.qty,
    });
    if (res.ok) {
      current = res.state;
      addedCount += 1;
    }
  }

  if (addedCount === 0) {
    return {
      ok: false,
      error: "Semua item dari pesanan tersebut sedang habis atau tidak tersedia.",
    };
  }
  return { ok: true, state: current, addedCount };
}

export function updateProfileInState(
  state: PaperieStoreState,
  input: { name: string; phone: string }
): { ok: true; state: PaperieStoreState } | { ok: false; error: string } {
  if (!state.currentUserId) {
    return { ok: false, error: "Silakan masuk terlebih dahulu." };
  }
  if (!input.name.trim()) {
    return { ok: false, error: "Nama lengkap tidak boleh kosong." };
  }
  return {
    ok: true,
    state: {
      ...state,
      users: state.users.map((u) =>
        u.id === state.currentUserId
          ? { ...u, name: input.name.trim(), phone: input.phone.trim() || "-" }
          : u
      ),
    },
  };
}

export function deleteAddressInState(
  state: PaperieStoreState,
  addressId: string
): PaperieStoreState {
  if (!state.currentUserId) return state;
  return {
    ...state,
    addresses: state.addresses.filter(
      (a) => !(a.id === addressId && a.userId === state.currentUserId)
    ),
  };
}

export function deleteCustomerAccountInState(
  state: PaperieStoreState
): PaperieStoreState {
  const user = state.users.find((u) => u.id === state.currentUserId);
  if (!user || user.role !== "customer") return state;

  const { [user.id]: _rw, ...restWishlists } = state.wishlistsByUser;
  const { [user.id]: _rc, ...restCarts } = state.cartByOwner;
  return {
    ...state,
    currentUserId: null,
    users: state.users.filter((u) => u.id !== user.id),
    addresses: state.addresses.filter((a) => a.userId !== user.id),
    wishlistsByUser: restWishlists,
    cartByOwner: restCarts,
  };
}

export function adminUpsertProductInState(
  state: PaperieStoreState,
  product: Product
): PaperieStoreState {
  const exists = state.products.some((p) => p.id === product.id);
  const nextProducts = exists
    ? state.products.map((p) => (p.id === product.id ? product : p))
    : [product, ...state.products];

  return {
    ...state,
    products: nextProducts,
    auditLogs: appendAudit(
      state,
      exists ? "Ubah produk" : "Tambah produk",
      product.name
    ),
  };
}

export function adminUpsertThemeInState(
  state: PaperieStoreState,
  theme: Theme
): PaperieStoreState {
  const exists = state.themes.some((t) => t.id === theme.id);
  const nextThemes = (
    exists
      ? state.themes.map((t) => (t.id === theme.id ? theme : t))
      : [...state.themes, theme]
  ).sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    ...state,
    themes: nextThemes,
    auditLogs: appendAudit(
      state,
      exists ? "Ubah tema" : "Tambah tema",
      theme.name
    ),
  };
}

export function adminUpsertBundleInState(
  state: PaperieStoreState,
  bundle: Bundle
): { ok: true; state: PaperieStoreState; warning?: string } | { ok: false; error: string } {
  if (bundle.items.length < 2) {
    return { ok: false, error: "Bundle wajib berisi minimal 2 produk." };
  }
  const savings = computeBundleSavings(
    bundle,
    indexVariantsById(state.products)
  );
  const warning = !savings.isValidDiscount
    ? "Peringatan: Harga bundle tidak lebih rendah dari total harga satuan normal."
    : undefined;

  const exists = state.bundles.some((b) => b.id === bundle.id);
  const nextBundles = exists
    ? state.bundles.map((b) => (b.id === bundle.id ? bundle : b))
    : [bundle, ...state.bundles];

  return {
    ok: true,
    warning,
    state: {
      ...state,
      bundles: nextBundles,
      auditLogs: appendAudit(
        state,
        exists ? "Ubah bundle" : "Tambah bundle",
        bundle.name
      ),
    },
  };
}

export function adminAdjustVariantStockInState(
  state: PaperieStoreState,
  productId: string,
  variantId: string,
  targetStock: number
): PaperieStoreState {
  const ts = nowIso();
  const movements: StockMovement[] = [];
  let skuLabel = variantId;

  const nextProducts = state.products.map((p) => {
    if (p.id !== productId) return p;
    return {
      ...p,
      variants: p.variants.map((v) => {
        if (v.id !== variantId) return v;
        skuLabel = v.sku;
        const safeStock = Math.max(v.reservedStock, Math.round(targetStock));
        const delta = safeStock - v.stock;
        movements.push({
          id: makeId("mov"),
          variantId: v.id,
          type: "adjust",
          qty: delta,
          reference: "ADMIN-STOCK",
          createdAt: ts,
        });
        return { ...v, stock: safeStock };
      }),
    };
  });

  return {
    ...state,
    products: nextProducts,
    stockMovements: [...movements, ...state.stockMovements],
    auditLogs: appendAudit(state, "Sesuaikan stok varian", skuLabel),
  };
}

export function adminUpsertVoucherInState(
  state: PaperieStoreState,
  voucher: Voucher
): PaperieStoreState {
  const exists = state.vouchers.some((v) => v.id === voucher.id);
  return {
    ...state,
    vouchers: exists
      ? state.vouchers.map((v) => (v.id === voucher.id ? voucher : v))
      : [voucher, ...state.vouchers],
    auditLogs: appendAudit(
      state,
      exists ? "Ubah voucher" : "Tambah voucher",
      voucher.code
    ),
  };
}

export function adminUpsertBannerInState(
  state: PaperieStoreState,
  banner: PromoBanner
): PaperieStoreState {
  const exists = state.banners.some((b) => b.id === banner.id);
  return {
    ...state,
    banners: exists
      ? state.banners.map((b) => (b.id === banner.id ? banner : b))
      : [banner, ...state.banners],
    auditLogs: appendAudit(
      state,
      exists ? "Ubah banner" : "Tambah banner",
      banner.title
    ),
  };
}

export function adminImportProductsCsvInState(
  state: PaperieStoreState,
  csvText: string
): { ok: true; state: PaperieStoreState; importedCount: number } | { ok: false; error: string } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return {
      ok: false,
      error: "CSV harus berisi header dan minimal satu baris produk.",
    };
  }

  const ts = nowIso();
  const created: Product[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const [name, sku, priceStr, stockStr, themeSlug, typeSlug] = lines[i]
      .split(",")
      .map((s) => s.trim());
    if (!name || !sku) continue;
    const theme =
      state.themes.find((t) => t.slug === themeSlug) ?? state.themes[0];
    const pType =
      state.productTypes.find((pt) => pt.slug === typeSlug) ??
      state.productTypes[0];
    const id = makeId("prod-csv");
    created.push({
      id,
      name,
      slug: `${name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${i}`,
      description: `${name} ditambahkan melalui impor CSV katalog admin.`,
      specs: { material: "Produk Katalog CSV" },
      weightGrams: 120,
      typeId: pType.id,
      themeIds: [theme.id],
      artwork: "notebook",
      variants: [
        {
          id: makeId("var-csv"),
          productId: id,
          sku,
          name: "Standar",
          colorHex: "#7A7065",
          price: Math.max(1000, Number(priceStr) || 35000),
          stock: Math.max(0, Number(stockStr) || 10),
          reservedStock: 0,
        },
      ],
      status: "active",
      badge: "baru",
      soldCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      createdAt: ts,
    });
  }

  if (created.length === 0) {
    return { ok: false, error: "Tidak ada baris produk valid dalam CSV." };
  }

  return {
    ok: true,
    importedCount: created.length,
    state: {
      ...state,
      products: [...created, ...state.products],
      auditLogs: appendAudit(
        state,
        `Impor CSV (${created.length} produk)`,
        created.map((p) => p.name).join(", ")
      ),
    },
  };
}

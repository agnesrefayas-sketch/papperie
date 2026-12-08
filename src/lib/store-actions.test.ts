import { describe, expect, it } from "vitest";
import { createInitialStoreState } from "./seed-data";
import type { PaperieStoreState } from "./types";
import {
  addToCartInState,
  cancelOrderInState,
  checkoutOrderInState,
  expireOverdueOrdersInState,
  loginUserInState,
  moderateReviewInState,
  simulatePaymentWebhookInState,
  submitReviewInState,
  toggleWishlistInState,
} from "./store";
import {
  adminImportProductsCsvInState,
  adminUpsertBundleInState,
  markOrderCompletedInState,
  moveWishlistToCartInState,
  reorderFromOrderInState,
  submitReturnRequestInState,
} from "./store-actions";

describe("Paperie store & end-to-end workflows", () => {
  it("supports guest checkout, payment webhook, and overdue expiration release", () => {
    let state: PaperieStoreState = { ...createInitialStoreState(), currentUserId: null };
    const added = addToCartInState(state, {
      targetType: "product",
      targetId: "prod-meadow-notebook",
      variantId: "var-meadow-sage",
      qty: 2,
    });
    expect(added.ok).toBe(true);
    if (!added.ok) return;
    state = added.state;

    const failedGuest = checkoutOrderInState(state, {
      address: {
        recipient: "Tamu",
        phone: "0811111111",
        province: "DKI Jakarta",
        city: "Jakarta Selatan",
        district: "Tebet",
        postalCode: "12810",
        fullAddress: "Jl. Tebet 1",
      },
      shippingOption: {
        id: "jne-reg",
        courier: "JNE",
        service: "Reguler",
        estimatedDays: "2-3 hari",
        cost: 11000,
      },
      paymentMethod: "qris",
    });
    expect(failedGuest.ok).toBe(false);

    const okGuest = checkoutOrderInState(state, {
      address: {
        recipient: "Tamu",
        phone: "0811111111",
        province: "DKI Jakarta",
        city: "Jakarta Selatan",
        district: "Tebet",
        postalCode: "12810",
        fullAddress: "Jl. Tebet 1",
      },
      guestEmail: "tamu@contoh.id",
      guestPhone: "0811111111",
      shippingOption: {
        id: "jne-reg",
        courier: "JNE",
        service: "Reguler",
        estimatedDays: "2-3 hari",
        cost: 11000,
      },
      paymentMethod: "qris",
    });
    expect(okGuest.ok).toBe(true);
    if (!okGuest.ok) return;

    const paid = simulatePaymentWebhookInState(
      okGuest.state,
      okGuest.order.id,
      "paid"
    );
    expect(paid.orders[0].status).toBe("dibayar");

    // Verify overdue unpaid order expires and releases stock reservation
    const futureIso = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString();
    const expired = expireOverdueOrdersInState(okGuest.state, futureIso);
    expect(expired.orders[0].status).toBe("dibatalkan");
    expect(expired.orders[0].payment.status).toBe("expired");
  });

  it("handles wishlist merge on login and move to cart", () => {
    let state: PaperieStoreState = { ...createInitialStoreState(), currentUserId: null };
    state = toggleWishlistInState(
      state,
      "product",
      "prod-meadow-notebook",
      "var-meadow-sage"
    ).state;
    expect(state.guestWishlist).toHaveLength(1);

    state = loginUserInState(state, "user-nadia");
    expect(state.guestWishlist).toHaveLength(0);
    const wishId = state.wishlistsByUser["user-nadia"][0].id;

    const moved = moveWishlistToCartInState(state, wishId, true);
    expect(moved.ok).toBe(true);
    if (!moved.ok) return;
    expect(moved.state.cartByOwner["user-nadia"]).toHaveLength(1);
  });

  it("completes review submission, moderation, and rating update", () => {
    let state = createInitialStoreState();
    const sub = submitReviewInState(state, {
      orderId: "ord-1001",
      orderItemId: "oi-1001-3",
      rating: 4,
      text: "Stiker botani menempel rapi di permukaan kertas gading.",
      mediaUrls: ["sample:sticker-1"],
    });
    expect(sub.ok).toBe(true);
    if (!sub.ok) return;
    expect(sub.review.status).toBe("pending");

    state = moderateReviewInState(sub.state, sub.review.id, { type: "approve" });
    const sticker = state.products.find(
      (p) => p.id === "prod-herbarium-stickers"
    )!;
    expect(sticker.ratingCount).toBe(1);
    expect(sticker.ratingAvg).toBe(4);
  });

  it("warns on overpriced bundle, imports CSV, and handles completion/return/reorder", () => {
    let state = createInitialStoreState();
    const bRes = adminUpsertBundleInState(state, {
      id: "bnd-warn",
      name: "Bundle Uji Harga",
      slug: "bundle-uji-harga",
      description: "Uji validasi harga bundle",
      themeIds: ["theme-minimalist"],
      bundlePrice: 900000,
      items: [
        { productId: "prod-minimalist-planner", variantId: "var-planner-stone", qty: 1 },
        { productId: "prod-mild-highlighter", variantId: "var-hl-calm", qty: 1 },
      ],
      isGiftSet: false,
      status: "active",
      soldCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      createdAt: "2026-11-30T10:00:00.000Z",
    });
    expect(bRes.ok).toBe(true);
    if (!bRes.ok) return;
    expect(bRes.warning).toBeDefined();

    const csvRes = adminImportProductsCsvInState(
      state,
      "name,sku,price,stock,themeSlug,typeSlug\nKertas Craft A5,PPR-CR-1,25000,20,retro-vintage,art-supplies"
    );
    expect(csvRes.ok).toBe(true);
    if (!csvRes.ok) return;
    expect(csvRes.importedCount).toBe(1);

    state = markOrderCompletedInState(csvRes.state, "ord-1003");
    const ret = submitReturnRequestInState(state, "ord-1003", "Sudut penyok", []);
    expect(ret.ok).toBe(true);

    const completedOrder = state.orders.find((o) => o.id === "ord-1001")!;
    const reordered = reorderFromOrderInState(state, completedOrder);
    expect(reordered.ok).toBe(true);

    const cancelErr = cancelOrderInState(state, "ord-1003");
    expect(cancelErr.ok).toBe(false);
  });
});

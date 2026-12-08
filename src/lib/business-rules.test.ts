import { describe, expect, it } from "vitest";
import {
  applyOrderStockSettlement,
  calculateShippingOptions,
  canUserReviewOrderItem,
  computeBundleSavings,
  computeBundleStock,
  getAvailableStock,
  indexVariantsById,
  mergeGuestWishlist,
  recalculateTargetRating,
  reserveStockForItems,
  validateVoucher,
} from "./business-rules";
import { createInitialStoreState } from "./seed-data";
import type { Order, Review } from "./types";

describe("Paperie PRD core business rules", () => {
  it("calculates available stock as stock minus reservedStock", () => {
    expect(getAvailableStock({ stock: 10, reservedStock: 3 })).toBe(7);
    expect(getAvailableStock({ stock: 2, reservedStock: 5 })).toBe(0);
  });

  it("computes bundle stock from the tightest component bottleneck (FR-BND-05)", () => {
    const state = createInitialStoreState();
    const bundle = state.bundles.find((b) => b.id === "bundle-pastel-starter")!;
    const variantIndex = indexVariantsById(state.products);
    const expected = Math.min(
      ...bundle.items.map((item) => {
        const entry = variantIndex.get(item.variantId)!;
        return Math.floor(getAvailableStock(entry.variant) / item.qty);
      })
    );
    expect(computeBundleStock(bundle, variantIndex)).toBe(expected);

    // Zeroing one component immediately makes the bundle out of stock
    const brokenProducts = state.products.map((p) =>
      p.id === "prod-pastel-stickers"
        ? {
            ...p,
            variants: p.variants.map((v) => ({ ...v, stock: 0 })),
          }
        : p
    );
    expect(
      computeBundleStock(bundle, indexVariantsById(brokenProducts))
    ).toBe(0);
  });

  it("computes bundle savings and validates bundle price < normal total (FR-BND-03, FR-BND-04)", () => {
    const state = createInitialStoreState();
    const bundle = state.bundles.find((b) => b.id === "bundle-pastel-starter")!;
    const savings = computeBundleSavings(
      bundle,
      indexVariantsById(state.products)
    );
    expect(savings.normalTotal).toBe(68000 + 26000 + 30000 + 45000);
    expect(savings.savingsAmount).toBe(169000 - 139000);
    expect(savings.savingsPercent).toBe(18);
    expect(savings.isValidDiscount).toBe(true);
  });

  it("reserves component stock atomically on checkout and restores or deducts accurately (FR-BND-06, FR-CHK-11)", () => {
    const state = createInitialStoreState();
    const now = "2026-11-30T10:00:00.000Z";
    const reserveResult = reserveStockForItems(
      state.products,
      state.bundles,
      [
        {
          targetType: "bundle",
          targetId: "bundle-pastel-starter",
          qty: 2,
        },
      ],
      "PPR-TEST-1",
      now
    );

    expect(reserveResult.ok).toBe(true);
    const blushAfterReserve = reserveResult.products
      .find((p) => p.id === "prod-cloud-notebook")!
      .variants.find((v) => v.id === "var-cloud-blush")!;
    expect(blushAfterReserve.reservedStock).toBe(2);
    expect(blushAfterReserve.stock).toBe(34);

    const mockOrder: Order = {
      ...state.orders[0],
      orderNumber: "PPR-TEST-1",
      items: [
        {
          id: "oi-test-1",
          targetType: "bundle",
          targetId: "bundle-pastel-starter",
          nameSnapshot: "Journaling Starter Kit - Pastel Dream",
          priceSnapshot: 139000,
          qty: 2,
        },
      ],
    };

    const committed = applyOrderStockSettlement(
      reserveResult.products,
      state.bundles,
      mockOrder,
      "commit_deduction",
      now
    );
    const blushCommitted = committed.products
      .find((p) => p.id === "prod-cloud-notebook")!
      .variants.find((v) => v.id === "var-cloud-blush")!;
    expect(blushCommitted.stock).toBe(32);
    expect(blushCommitted.reservedStock).toBe(0);

    const released = applyOrderStockSettlement(
      reserveResult.products,
      state.bundles,
      mockOrder,
      "release_reservation",
      now
    );
    const blushReleased = released.products
      .find((p) => p.id === "prod-cloud-notebook")!
      .variants.find((v) => v.id === "var-cloud-blush")!;
    expect(blushReleased.stock).toBe(34);
    expect(blushReleased.reservedStock).toBe(0);
  });

  it("enforces verified purchase and single review per order item (FR-REV-01, FR-REV-03)", () => {
    const state = createInitialStoreState();
    const completedOrder = state.orders.find((o) => o.id === "ord-1001")!;
    const shippedOrder = state.orders.find((o) => o.id === "ord-1003")!;

    // Already reviewed oi-1001-1 in seed
    expect(
      canUserReviewOrderItem(
        completedOrder,
        "oi-1001-1",
        "user-nadia",
        state.reviews
      ).allowed
    ).toBe(false);

    // Not yet reviewed oi-1001-3 on completed order -> allowed
    expect(
      canUserReviewOrderItem(
        completedOrder,
        "oi-1001-3",
        "user-nadia",
        state.reviews
      ).allowed
    ).toBe(true);

    // Order still shipped (not selesai) -> rejected
    expect(
      canUserReviewOrderItem(
        shippedOrder,
        "oi-1003-1",
        "user-nadia",
        state.reviews
      ).allowed
    ).toBe(false);
  });

  it("recalculates ratings exclusively from approved reviews (FR-REV-11)", () => {
    const reviews: Review[] = [
      {
        id: "r1",
        userId: "u1",
        authorDisplay: "U1",
        orderId: "o1",
        orderItemId: "oi1",
        targetType: "product",
        targetId: "p1",
        rating: 5,
        text: "Bagus sekali",
        mediaUrls: [],
        status: "approved",
        helpfulUserIds: [],
        reportedByUserIds: [],
        createdAt: "2026-11-01T00:00:00.000Z",
      },
      {
        id: "r2",
        userId: "u2",
        authorDisplay: "U2",
        orderId: "o2",
        orderItemId: "oi2",
        targetType: "product",
        targetId: "p1",
        rating: 1,
        text: "Pending tidak dihitung",
        mediaUrls: [],
        status: "pending",
        helpfulUserIds: [],
        reportedByUserIds: [],
        createdAt: "2026-11-02T00:00:00.000Z",
      },
    ];

    const summary = recalculateTargetRating(reviews, "product", "p1");
    expect(summary.count).toBe(1);
    expect(summary.average).toBe(5);
    expect(summary.distribution[5]).toBe(1);
    expect(summary.distribution[1]).toBe(0);
  });

  it("merges guest wishlist into account wishlist without duplicates (FR-WSH-03)", () => {
    const merged = mergeGuestWishlist(
      [
        {
          id: "w1",
          targetType: "product",
          targetId: "prod-1",
          variantId: "var-1",
          addedAt: "2026-11-01T00:00:00.000Z",
        },
      ],
      [
        {
          id: "w2",
          targetType: "product",
          targetId: "prod-1",
          variantId: "var-1",
          addedAt: "2026-11-02T00:00:00.000Z",
        },
        {
          id: "w3",
          targetType: "bundle",
          targetId: "bundle-1",
          addedAt: "2026-11-02T00:00:00.000Z",
        },
      ]
    );
    expect(merged).toHaveLength(2);
  });

  it("validates vouchers and calculates shipping rates by province & weight", () => {
    const state = createInitialStoreState();
    const v1 = state.vouchers.find((v) => v.code === "PAPERIE10")!;
    expect(
      validateVoucher(v1, 80000, "2026-11-30T10:00:00.000Z").valid
    ).toBe(false);
    expect(
      validateVoucher(v1, 150000, "2026-11-30T10:00:00.000Z").discount
    ).toBe(15000);

    const jabodetabek = calculateShippingOptions("DKI Jakarta", 600);
    const kalimantan = calculateShippingOptions("Kalimantan Timur", 1400);
    expect(kalimantan[0].cost).toBeGreaterThan(jabodetabek[0].cost);
  });
});

"use client";

import React, { useMemo, useState } from "react";
import { AdminCatalogPanel } from "@/components/admin/AdminCatalogPanel";
import { AdminOperationsPanel } from "@/components/admin/AdminOperationsPanel";
import { useStore } from "@/components/StoreProvider";
import { formatRupiah, getAvailableStock } from "@/lib/business-rules";

export default function AdminPage() {
  const { state, hydrated, currentUser, loginAsUser, resetDemoData } =
    useStore();
  const [tab, setTab] = useState<
    "ringkasan" | "produk" | "tema" | "bundle" | "pesanan" | "review" | "promo"
  >("ringkasan");

  const stats = useMemo(() => {
    const paidOrders = state.orders.filter(
      (o) => o.status !== "menunggu_pembayaran" && o.status !== "dibatalkan"
    );
    const revenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const pendingReviews = state.reviews.filter(
      (r) => r.status === "pending"
    ).length;
    const actionNeededOrders = state.orders.filter(
      (o) => o.status === "dibayar" || o.status === "diproses"
    ).length;

    const lowStockVariants = state.products.flatMap((p) =>
      p.variants
        .filter((v) => getAvailableStock(v) <= 10)
        .map((v) => ({ product: p, variant: v, avail: getAvailableStock(v) }))
    );

    const wishlistCounts = new Map<string, number>();
    for (const items of Object.values(state.wishlistsByUser)) {
      for (const item of items) {
        wishlistCounts.set(
          item.targetId,
          (wishlistCounts.get(item.targetId) ?? 0) + 1
        );
      }
    }
    const topWishlisted = Array.from(wishlistCounts.entries())
      .map(([id, count]) => ({
        name:
          state.products.find((p) => p.id === id)?.name ??
          state.bundles.find((b) => b.id === id)?.name ??
          id,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const topProducts = [...state.products]
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 5);

    return {
      revenue,
      paidCount: paidOrders.length,
      pendingReviews,
      actionNeededOrders,
      lowStockVariants,
      topWishlisted,
      topProducts,
    };
  }, [state]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
        Memuat panel admin...
      </div>
    );
  }

  const isStaff = currentUser && currentUser.role !== "customer";

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 py-14 space-y-5">
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#231F1D]">
            Akses Panel Admin Terbatas
          </h1>
          <p className="text-sm text-[#5C544B]">
            Panel ini hanya dapat diakses oleh peran pengelola toko (Super
            Admin, Staf Produk, Staf Pesanan, atau Moderator). Saat ini Anda
            masuk sebagai{" "}
            <strong>{currentUser?.name ?? "Tamu (Belum Login)"}</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => loginAsUser("user-admin")}
              className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-4 text-xs font-semibold text-white hover:bg-[#8B2E20]"
            >
              Masuk sebagai Sari Kusuma (Super Admin)
            </button>
            <button
              type="button"
              onClick={() => loginAsUser("user-mod")}
              className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D]"
            >
              Masuk sebagai Bagas Wijaya (Moderator)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
            Panel Pengelola Paperie
          </h1>
          <p className="text-sm text-[#5C544B] mt-1">
            Aktif sebagai <strong>{currentUser.name}</strong> ({currentUser.role}
            ). Seluruh angka di bawah dihitung langsung dari data transaksi dan
            katalog saat ini.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="no-print min-h-[44px] self-start rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
        >
          Reset Data Contoh
        </button>
      </div>

      <nav
        aria-label="Navigasi modul admin"
        className="no-print flex flex-wrap gap-2 border-b border-[#DDD5C7] pb-4"
      >
        {(
          [
            { key: "ringkasan", label: "Ringkasan & Stok Menipis" },
            { key: "produk", label: "Produk & Stok" },
            { key: "tema", label: "Tema" },
            { key: "bundle", label: "Bundle" },
            {
              key: "pesanan",
              label: `Pesanan (${state.orders.length})`,
            },
            {
              key: "review",
              label: `Moderasi Review (${stats.pendingReviews} pending)`,
            },
            { key: "promo", label: "Voucher, Banner & Log" },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`min-h-[44px] rounded-[6px] border px-3.5 text-xs font-semibold ${
              tab === item.key
                ? "border-[#231F1D] bg-[#231F1D] text-white"
                : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#F2ECE1]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {tab === "ringkasan" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-1">
              <p className="text-xs text-[#5C544B]">
                Omzet Tercatat ({stats.paidCount} pesanan dibayar/selesai)
              </p>
              <p className="font-display text-2xl font-semibold text-[#231F1D] tabular-nums">
                {formatRupiah(stats.revenue)}
              </p>
            </div>
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-1">
              <p className="text-xs text-[#5C544B]">Pesanan Siap Diproses</p>
              <p className="font-display text-2xl font-semibold text-[#231F1D] tabular-nums">
                {stats.actionNeededOrders}
              </p>
            </div>
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-1">
              <p className="text-xs text-[#5C544B]">Ulasan Menunggu Moderasi</p>
              <p className="font-display text-2xl font-semibold text-[#8A5800] tabular-nums">
                {stats.pendingReviews}
              </p>
            </div>
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-1">
              <p className="text-xs text-[#5C544B]">Varian Stok &le; 10 Unit</p>
              <p className="font-display text-2xl font-semibold text-[#9E2A2B] tabular-nums">
                {stats.lowStockVariants.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#231F1D]">
                Peringatan Stok Menipis (FR-ADM-05)
              </h2>
              {stats.lowStockVariants.length === 0 ? (
                <p className="text-sm text-[#335443]">
                  Seluruh varian memiliki stok di atas 10 unit.
                </p>
              ) : (
                <ul className="divide-y divide-[#DDD5C7] text-sm">
                  {stats.lowStockVariants.map(({ product, variant, avail }) => (
                    <li
                      key={variant.id}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium text-[#231F1D]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#5C544B]">
                          {variant.name} ({variant.sku})
                        </p>
                      </div>
                      <span className="font-bold text-[#9E2A2B] tabular-nums">
                        Sisa {avail}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#231F1D]">
                Sinyal Permintaan Wishlist (FR-WSH-10)
              </h2>
              {stats.topWishlisted.length === 0 ? (
                <p className="text-sm text-[#5C544B]">
                  Belum ada item di wishlist akun pelanggan.
                </p>
              ) : (
                <ul className="divide-y divide-[#DDD5C7] text-sm">
                  {stats.topWishlisted.map((w) => (
                    <li
                      key={w.name}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-[#231F1D]">{w.name}</span>
                      <span className="font-semibold text-[#335443] tabular-nums">
                        {w.count} akun
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#231F1D]">
                Produk Terlaris (FR-ADM-09)
              </h2>
              <ul className="divide-y divide-[#DDD5C7] text-sm">
                {stats.topProducts.map((p) => (
                  <li
                    key={p.id}
                    className="py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-[#231F1D] truncate">{p.name}</span>
                    <span className="font-semibold tabular-nums shrink-0">
                      {p.soldCount} terjual
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {(tab === "produk" || tab === "tema" || tab === "bundle") && (
        <AdminCatalogPanel activeTab={tab} />
      )}

      {(tab === "pesanan" || tab === "review" || tab === "promo") && (
        <AdminOperationsPanel activeTab={tab} />
      )}
    </div>
  );
}

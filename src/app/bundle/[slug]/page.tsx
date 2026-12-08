"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useMemo, useState } from "react";
import { HeartIcon, StarIcon } from "@/components/Icons";
import { ReviewSection } from "@/components/ReviewSection";
import { BundleArtwork } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";
import {
  computeBundleSavings,
  computeBundleStock,
  formatRupiah,
  getAvailableStock,
  indexVariantsById,
} from "@/lib/business-rules";

export default function BundleDetailPage() {
  const params = useParams<{ slug: string }>();
  const { state, addToCart, isWishlisted, toggleWishlist } = useStore();
  const [qty, setQty] = useState(1);

  const bundle = state.bundles.find(
    (b) => b.slug === params.slug && b.status === "active"
  );

  const variantIndex = useMemo(
    () => indexVariantsById(state.products),
    [state.products]
  );

  if (!bundle) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
          Bundle tidak ditemukan
        </h1>
        <Link
          href="/bundle"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
        >
          Kembali ke Daftar Bundle
        </Link>
      </div>
    );
  }

  const savings = computeBundleSavings(bundle, variantIndex);
  const availableStock = computeBundleStock(bundle, variantIndex);
  const themes = state.themes.filter((t) => bundle.themeIds.includes(t.id));
  const wishlisted = isWishlisted("bundle", bundle.id);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C544B] mb-6">
        <Link href="/" className="hover:underline">
          Beranda
        </Link>{" "}
        /{" "}
        <Link href="/bundle" className="hover:underline">
          Bundle
        </Link>{" "}
        / <span className="text-[#231F1D]">{bundle.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <BundleArtwork
            accentHex={themes[0]?.palette.accent ?? "#8C4250"}
            bgHex={themes[0]?.palette.bg ?? "#F9F1F3"}
            label={bundle.name}
            className="w-full h-80 sm:h-96"
          />

          <div className="rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] p-4 space-y-1.5 text-xs text-[#5C544B]">
            <p className="font-semibold text-[#231F1D]">
              Perhitungan Stok Otomatis
            </p>
            <p>
              Ketersediaan paket dihitung dari nilai terkecil antara stok
              tersedia tiap komponen dibagi jumlah item per paket. Jika salah
              satu item habis, bundle otomatis berstatus Stok Habis.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[4px] bg-[#335443] px-2.5 py-0.5 text-xs font-semibold text-white">
                Hemat {formatRupiah(savings.savingsAmount)} ({savings.savingsPercent}%)
              </span>
              {bundle.isGiftSet && (
                <span className="rounded-[4px] bg-[#231F1D] px-2.5 py-0.5 text-xs font-semibold text-white">
                  Gift Set Siap Hadiah
                </span>
              )}
              {themes.map((t) => (
                <Link
                  key={t.id}
                  href={`/tema/${t.slug}`}
                  className="rounded-[4px] border border-[#DDD5C7] px-2.5 py-0.5 text-xs font-medium"
                  style={{ backgroundColor: t.palette.bg, color: t.palette.ink }}
                >
                  Tema: {t.name}
                </Link>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
              {bundle.name}
            </h1>

            <div className="flex items-center gap-2 text-sm">
              <StarIcon filled={bundle.ratingCount > 0} className="w-4 h-4 text-[#8A5800]" />
              <span className="font-semibold text-[#231F1D] tabular-nums">
                {bundle.ratingCount > 0
                  ? `${bundle.ratingAvg.toFixed(1)} (${bundle.ratingCount} ulasan)`
                  : "Belum ada ulasan"}
              </span>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#231F1D] leading-relaxed">
            {bundle.description}
          </p>

          <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#DDD5C7] pb-3">
              <div>
                <p className="text-xs text-[#5C544B] line-through tabular-nums">
                  Total Harga Satuan: {formatRupiah(savings.normalTotal)}
                </p>
                <p className="text-2xl font-bold text-[#231F1D] tabular-nums">
                  {formatRupiah(bundle.bundlePrice)}
                </p>
              </div>
              <span
                className={`text-xs font-semibold ${
                  availableStock > 0 ? "text-[#335443]" : "text-[#9E2A2B]"
                }`}
              >
                {availableStock > 0
                  ? `Stok paket tersedia: ${availableStock} set`
                  : "Stok Habis"}
              </span>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#231F1D] mb-2">
                Rincian Isi Bundle ({bundle.items.length} jenis produk)
              </h2>
              <ul className="divide-y divide-[#DDD5C7] text-sm">
                {bundle.items.map((item) => {
                  const entry = variantIndex.get(item.variantId);
                  if (!entry) return null;
                  const compStock = getAvailableStock(entry.variant);
                  return (
                    <li
                      key={item.variantId}
                      className="py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/produk/${entry.product.slug}`}
                          className="font-medium text-[#231F1D] hover:text-[#A93B2A] hover:underline"
                        >
                          {item.qty}x {entry.product.name}
                        </Link>
                        <p className="text-xs text-[#5C544B]">
                          Varian: {entry.variant.name} | Sisa stok komponen:{" "}
                          {compStock}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#5C544B] tabular-nums shrink-0">
                        {formatRupiah(entry.variant.price * item.qty)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah bundle"
                className="min-h-[44px] min-w-[44px] text-base font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
              >
                -
              </button>
              <span className="px-4 text-sm font-semibold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) => Math.min(Math.max(1, availableStock), q + 1))
                }
                aria-label="Tambah jumlah bundle"
                className="min-h-[44px] min-w-[44px] text-base font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={() =>
                addToCart({
                  targetType: "bundle",
                  targetId: bundle.id,
                  qty,
                })
              }
              className="flex-1 min-w-[190px] min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20] disabled:bg-[#DDD5C7] disabled:text-[#5C544B] disabled:cursor-not-allowed"
            >
              {availableStock > 0
                ? "Tambah Bundle ke Keranjang"
                : "Bundle Sedang Habis"}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist("bundle", bundle.id)}
              aria-pressed={wishlisted}
              className={`min-h-[44px] inline-flex items-center gap-2 rounded-[6px] border px-4 text-sm font-semibold ${
                wishlisted
                  ? "border-[#A93B2A] bg-[#FFFFFF] text-[#A93B2A]"
                  : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#F2ECE1]"
              }`}
            >
              <HeartIcon filled={wishlisted} className="w-5 h-5" />
              <span>{wishlisted ? "Tersimpan" : "Wishlist"}</span>
            </button>
          </div>
        </div>
      </div>

      <ReviewSection targetType="bundle" targetId={bundle.id} />
    </div>
  );
}

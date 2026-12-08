"use client";

import Link from "next/link";
import React, { useMemo } from "react";
import { TrashIcon } from "@/components/Icons";
import { BundleArtwork, ProductArtwork } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";
import {
  computeBundleStock,
  formatRupiah,
  getAvailableStock,
  indexVariantsById,
} from "@/lib/business-rules";

export default function WishlistPage() {
  const {
    state,
    hydrated,
    currentUser,
    wishlist,
    toggleWishlist,
    moveWishlistToCart,
  } = useStore();

  const variantIndex = useMemo(
    () => indexVariantsById(state.products),
    [state.products]
  );

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
        Memuat wishlist Anda...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
            Wishlist Saya
          </h1>
          <p className="text-sm text-[#5C544B] mt-1">
            Simpan produk maupun paket bundle incaran untuk dibeli kapan saja.
          </p>
        </div>
        {!currentUser && (
          <Link
            href="/akun"
            className="min-h-[44px] inline-flex items-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
          >
            Masuk untuk sinkronisasi wishlist
          </Link>
        )}
      </div>

      {!currentUser && wishlist.length > 0 && (
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] p-4 text-xs text-[#231F1D]">
          Wishlist tamu tersimpan di browser ini dan akan otomatis digabungkan
          ke akun Anda ketika Anda masuk.
        </div>
      )}

      {wishlist.length === 0 ? (
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Wishlist Anda masih kosong
          </h2>
          <p className="text-sm text-[#5C544B] max-w-md mx-auto">
            Tekan ikon hati pada produk atau bundle yang Anda sukai untuk
            menyimpannya di sini.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/tema"
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
            >
              Jelajahi Tema
            </Link>
            <Link
              href="/bundle"
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
            >
              Lihat Bundle
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {wishlist.map((item) => {
            if (item.targetType === "product") {
              const product = state.products.find((p) => p.id === item.targetId);
              const variant =
                product?.variants.find((v) => v.id === item.variantId) ??
                product?.variants[0];
              const isUnavailable = !product || product.status !== "active" || !variant;
              const stock =
                !isUnavailable && variant ? getAvailableStock(variant) : 0;

              return (
                <article
                  key={item.id}
                  className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-20 shrink-0">
                      <ProductArtwork
                        kind={product?.artwork ?? "notebook"}
                        accentHex={variant?.colorHex ?? "#7A7065"}
                        className="w-20 h-20"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      {isUnavailable ? (
                        <p className="text-sm font-semibold text-[#9E2A2B]">
                          Produk Tidak Tersedia
                        </p>
                      ) : (
                        <Link
                          href={`/produk/${product.slug}`}
                          className="font-display text-lg font-semibold text-[#231F1D] hover:text-[#A93B2A] hover:underline block truncate"
                        >
                          {product.name}
                        </Link>
                      )}
                      {variant && (
                        <p className="text-xs text-[#5C544B]">
                          Varian: {variant.name}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        {variant && (
                          <span className="text-sm font-bold text-[#231F1D] tabular-nums">
                            {formatRupiah(variant.price)}
                          </span>
                        )}
                        <span
                          className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${
                            isUnavailable || stock <= 0
                              ? "bg-[#FDF2F2] text-[#9E2A2B] border border-[#9E2A2B]/40"
                              : "bg-[#F2ECE1] text-[#335443]"
                          }`}
                        >
                          {isUnavailable
                            ? "Tidak tersedia"
                            : stock > 0
                            ? `Tersedia (${stock})`
                            : "Stok Habis"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isUnavailable || stock <= 0}
                      onClick={() => moveWishlistToCart(item.id, false)}
                      className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-4 text-xs font-semibold text-white hover:bg-[#8B2E20] disabled:bg-[#DDD5C7] disabled:text-[#5C544B] disabled:cursor-not-allowed"
                    >
                      Pindahkan ke Keranjang
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleWishlist(
                          item.targetType,
                          item.targetId,
                          item.variantId
                        )
                      }
                      aria-label="Hapus dari wishlist"
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] text-[#9E2A2B] hover:bg-[#FDF2F2]"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            }

            const bundle = state.bundles.find((b) => b.id === item.targetId);
            const isUnavailable = !bundle || bundle.status !== "active";
            const stock = !isUnavailable
              ? computeBundleStock(bundle, variantIndex)
              : 0;

            return (
              <article
                key={item.id}
                className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-20 shrink-0">
                    <BundleArtwork className="w-20 h-20" label={bundle?.name} />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <span className="inline-block rounded-[4px] bg-[#335443] px-2 py-0.5 text-[11px] font-semibold text-white">
                      Bundle
                    </span>
                    {isUnavailable ? (
                      <p className="text-sm font-semibold text-[#9E2A2B]">
                        Bundle Tidak Tersedia
                      </p>
                    ) : (
                      <Link
                        href={`/bundle/${bundle.slug}`}
                        className="font-display text-lg font-semibold text-[#231F1D] hover:text-[#A93B2A] hover:underline block truncate"
                      >
                        {bundle.name}
                      </Link>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      {bundle && (
                        <span className="text-sm font-bold text-[#231F1D] tabular-nums">
                          {formatRupiah(bundle.bundlePrice)}
                        </span>
                      )}
                      <span
                        className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${
                          isUnavailable || stock <= 0
                            ? "bg-[#FDF2F2] text-[#9E2A2B]"
                            : "bg-[#F2ECE1] text-[#335443]"
                        }`}
                      >
                        {isUnavailable
                          ? "Tidak tersedia"
                          : stock > 0
                          ? `Tersedia (${stock} set)`
                          : "Stok Habis"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isUnavailable || stock <= 0}
                    onClick={() => moveWishlistToCart(item.id, false)}
                    className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-4 text-xs font-semibold text-white hover:bg-[#8B2E20] disabled:bg-[#DDD5C7] disabled:text-[#5C544B] disabled:cursor-not-allowed"
                  >
                    Pindahkan ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(item.targetType, item.targetId)}
                    aria-label="Hapus bundle dari wishlist"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] text-[#9E2A2B] hover:bg-[#FDF2F2]"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

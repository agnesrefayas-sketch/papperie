"use client";

import Link from "next/link";
import React from "react";
import {
  computeBundleSavings,
  computeBundleStock,
  formatRupiah,
  getProductAvailableStock,
  getProductPriceRange,
  indexVariantsById,
} from "@/lib/business-rules";
import type { Bundle, Product } from "@/lib/types";
import { HeartIcon, StarIcon } from "./Icons";
import { BundleArtwork, ProductArtwork } from "./StationeryArt";
import { useStore } from "./StoreProvider";

export function ProductCard({ product }: { product: Product }) {
  const { state, isWishlisted, toggleWishlist, addToCart } = useStore();
  const priceRange = getProductPriceRange(product);
  const availableStock = getProductAvailableStock(product);
  const firstAvailableVariant =
    product.variants.find((v) => v.stock - v.reservedStock > 0) ??
    product.variants[0];

  const primaryTheme = state.themes.find((t) => product.themeIds.includes(t.id));
  const wishlisted = isWishlisted(
    "product",
    product.id,
    firstAvailableVariant?.id
  );

  return (
    <article className="group flex flex-col rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] transition-colors hover:border-[#7A7065]">
      <div className="relative p-3 pb-0">
        <Link href={`/produk/${product.slug}`} className="block">
          <ProductArtwork
            kind={product.artwork}
            accentHex={firstAvailableVariant?.colorHex ?? "#4A5D44"}
            bgHex={primaryTheme?.palette.bg ?? "#F3EFE4"}
            label={product.name}
            className="w-full h-44"
          />
        </Link>

        <div className="absolute top-5 left-5 flex flex-wrap gap-1.5">
          {availableStock <= 0 ? (
            <span className="rounded-[4px] bg-[#231F1D] px-2 py-0.5 text-[11px] font-semibold text-white">
              Stok Habis
            </span>
          ) : product.badge ? (
            <span
              className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold text-white ${
                product.badge === "diskon"
                  ? "bg-[#A93B2A]"
                  : product.badge === "terlaris"
                  ? "bg-[#335443]"
                  : "bg-[#231F1D]"
              }`}
            >
              {product.badge === "baru"
                ? "Baru"
                : product.badge === "terlaris"
                ? "Terlaris"
                : "Diskon"}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() =>
            toggleWishlist("product", product.id, firstAvailableVariant?.id)
          }
          aria-label={
            wishlisted
              ? `Hapus ${product.name} dari wishlist`
              : `Simpan ${product.name} ke wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute top-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border transition-colors ${
            wishlisted
              ? "border-[#A93B2A] bg-[#FFFFFF] text-[#A93B2A]"
              : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:text-[#A93B2A]"
          }`}
        >
          <HeartIcon filled={wishlisted} className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C544B]">
          {primaryTheme && <span>{primaryTheme.name}</span>}
          {product.variants.length > 1 && (
            <span>({product.variants.length} varian)</span>
          )}
        </div>

        <Link
          href={`/produk/${product.slug}`}
          className="mt-1 font-display text-base font-semibold text-[#231F1D] hover:text-[#A93B2A] line-clamp-2"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          <StarIcon
            className="w-4 h-4 text-[#8A5800]"
            filled={product.ratingCount > 0}
          />
          {product.ratingCount > 0 ? (
            <span className="font-medium text-[#231F1D] tabular-nums">
              {product.ratingAvg.toFixed(1)}{" "}
              <span className="text-[#5C544B]">
                ({product.ratingCount} ulasan)
              </span>
            </span>
          ) : (
            <span className="text-[#5C544B]">Belum ada ulasan</span>
          )}
        </div>

        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div>
            {priceRange.compareAtMin && (
              <p className="text-xs text-[#5C544B] line-through tabular-nums">
                {formatRupiah(priceRange.compareAtMin)}
              </p>
            )}
            <p className="text-base font-bold text-[#231F1D] tabular-nums">
              {formatRupiah(priceRange.min)}
            </p>
          </div>

          {availableStock <= 0 ? (
            <Link
              href={`/produk/${product.slug}`}
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] px-3 text-xs font-semibold text-[#5C544B]"
            >
              Detail
            </Link>
          ) : product.variants.length > 1 ? (
            <Link
              href={`/produk/${product.slug}`}
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
            >
              Pilih Varian
            </Link>
          ) : (
            <button
              type="button"
              onClick={() =>
                addToCart({
                  targetType: "product",
                  targetId: product.id,
                  variantId: firstAvailableVariant?.id,
                  qty: 1,
                })
              }
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-3.5 text-xs font-semibold text-white hover:bg-[#8B2E20]"
            >
              + Keranjang
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function BundleCard({ bundle }: { bundle: Bundle }) {
  const { state, isWishlisted, toggleWishlist, addToCart } = useStore();
  const variantIndex = indexVariantsById(state.products);
  const savings = computeBundleSavings(bundle, variantIndex);
  const stock = computeBundleStock(bundle, variantIndex);
  const primaryTheme = state.themes.find((t) => bundle.themeIds.includes(t.id));
  const wishlisted = isWishlisted("bundle", bundle.id);

  return (
    <article className="flex flex-col rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] transition-colors hover:border-[#7A7065]">
      <div className="relative p-3 pb-0">
        <Link href={`/bundle/${bundle.slug}`} className="block">
          <BundleArtwork
            accentHex={primaryTheme?.palette.accent ?? "#8C4250"}
            bgHex={primaryTheme?.palette.bg ?? "#F9F1F3"}
            label={bundle.name}
            className="w-full h-44"
          />
        </Link>

        <div className="absolute top-5 left-5 flex flex-wrap gap-1.5">
          <span className="rounded-[4px] bg-[#335443] px-2 py-0.5 text-[11px] font-semibold text-white">
            Hemat {formatRupiah(savings.savingsAmount)} ({savings.savingsPercent}%)
          </span>
          {bundle.isGiftSet && (
            <span className="rounded-[4px] bg-[#231F1D] px-2 py-0.5 text-[11px] font-semibold text-white">
              Gift Set
            </span>
          )}
          {stock <= 0 && (
            <span className="rounded-[4px] bg-[#9E2A2B] px-2 py-0.5 text-[11px] font-semibold text-white">
              Stok Habis
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist("bundle", bundle.id)}
          aria-label={
            wishlisted
              ? `Hapus ${bundle.name} dari wishlist`
              : `Simpan ${bundle.name} ke wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute top-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full border transition-colors ${
            wishlisted
              ? "border-[#A93B2A] bg-[#FFFFFF] text-[#A93B2A]"
              : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:text-[#A93B2A]"
          }`}
        >
          <HeartIcon filled={wishlisted} className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-3">
        <p className="text-xs text-[#5C544B]">
          {primaryTheme?.name ?? "Bundle"} | {bundle.items.length} item di dalam paket
        </p>

        <Link
          href={`/bundle/${bundle.slug}`}
          className="mt-1 font-display text-lg font-semibold text-[#231F1D] hover:text-[#A93B2A]"
        >
          {bundle.name}
        </Link>

        <ul className="mt-2 space-y-1 text-xs text-[#5C544B]">
          {bundle.items.slice(0, 3).map((item) => {
            const entry = variantIndex.get(item.variantId);
            return (
              <li key={item.variantId} className="truncate">
                {item.qty}x {entry?.product.name ?? "Produk"}
              </li>
            );
          })}
          {bundle.items.length > 3 && (
            <li className="font-medium text-[#231F1D]">
              +{bundle.items.length - 3} item lainnya
            </li>
          )}
        </ul>

        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <StarIcon
            className="w-4 h-4 text-[#8A5800]"
            filled={bundle.ratingCount > 0}
          />
          {bundle.ratingCount > 0 ? (
            <span className="font-medium text-[#231F1D] tabular-nums">
              {bundle.ratingAvg.toFixed(1)} ({bundle.ratingCount} ulasan)
            </span>
          ) : (
            <span className="text-[#5C544B]">Belum ada ulasan</span>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <p className="text-xs text-[#5C544B] line-through tabular-nums">
              Normal {formatRupiah(savings.normalTotal)}
            </p>
            <p className="text-lg font-bold text-[#231F1D] tabular-nums">
              {formatRupiah(bundle.bundlePrice)}
            </p>
          </div>

          <button
            type="button"
            disabled={stock <= 0}
            onClick={() =>
              addToCart({
                targetType: "bundle",
                targetId: bundle.id,
                qty: 1,
              })
            }
            className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-4 text-xs font-semibold text-white hover:bg-[#8B2E20] disabled:bg-[#DDD5C7] disabled:text-[#5C544B] disabled:cursor-not-allowed"
          >
            {stock <= 0 ? "Habis" : "Tambah Bundle"}
          </button>
        </div>
      </div>
    </article>
  );
}

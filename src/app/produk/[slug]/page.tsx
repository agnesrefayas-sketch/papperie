"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { BundleCard, ProductCard } from "@/components/CatalogCards";
import { HeartIcon, StarIcon } from "@/components/Icons";
import { ReviewSection } from "@/components/ReviewSection";
import { ProductArtwork } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";
import { formatRupiah, getAvailableStock } from "@/lib/business-rules";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { state, addToCart, isWishlisted, toggleWishlist } = useStore();
  const product = state.products.find(
    (p) => p.slug === params.slug && p.status === "active"
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product && product.variants.length > 0) {
      const firstInStock =
        product.variants.find((v) => getAvailableStock(v) > 0) ??
        product.variants[0];
      setSelectedVariantId(firstInStock.id);
      setQty(1);
    }
  }, [product]);

  const activeVariant = useMemo(() => {
    if (!product) return undefined;
    return (
      product.variants.find((v) => v.id === selectedVariantId) ??
      product.variants[0]
    );
  }, [product, selectedVariantId]);

  const relatedThemes = useMemo(() => {
    if (!product) return [];
    return state.themes.filter((t) => product.themeIds.includes(t.id));
  }, [state.themes, product]);

  const productType = useMemo(() => {
    if (!product) return undefined;
    return state.productTypes.find((pt) => pt.id === product.typeId);
  }, [state.productTypes, product]);

  const containingBundles = useMemo(() => {
    if (!product) return [];
    return state.bundles.filter(
      (b) =>
        b.status === "active" &&
        b.items.some((item) => item.productId === product.id)
    );
  }, [state.bundles, product]);

  const sameThemeProducts = useMemo(() => {
    if (!product) return [];
    return state.products
      .filter(
        (p) =>
          p.status === "active" &&
          p.id !== product.id &&
          p.themeIds.some((tid) => product.themeIds.includes(tid))
      )
      .slice(0, 4);
  }, [state.products, product]);

  if (!product || !activeVariant) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
          Produk tidak ditemukan
        </h1>
        <p className="text-sm text-[#5C544B]">
          Produk mungkin sedang dinonaktifkan atau tautan tidak valid.
        </p>
        <Link
          href="/produk"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
        >
          Lihat Semua Produk
        </Link>
      </div>
    );
  }

  const available = getAvailableStock(activeVariant);
  const wishlisted = isWishlisted("product", product.id, activeVariant.id);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: activeVariant.sku,
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: activeVariant.price,
      availability:
        available > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs text-[#5C544B] mb-6">
        <Link href="/" className="hover:underline">
          Beranda
        </Link>{" "}
        /{" "}
        <Link href="/produk" className="hover:underline">
          Produk
        </Link>{" "}
        / <span className="text-[#231F1D]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-3">
          <ProductArtwork
            kind={product.artwork}
            accentHex={activeVariant.colorHex}
            bgHex={relatedThemes[0]?.palette.bg ?? "#F3EFE4"}
            label={product.name}
            className="w-full h-80 sm:h-96"
          />

          {product.variants.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {product.variants.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`rounded-[4px] border p-2 text-left transition-colors ${
                    variant.id === activeVariant.id
                      ? "border-[#A93B2A] bg-[#FFFFFF]"
                      : "border-[#DDD5C7] bg-[#FAF7F2] hover:border-[#7A7065]"
                  }`}
                >
                  <div
                    className="w-full h-10 rounded-[2px] border border-[#DDD5C7]"
                    style={{ backgroundColor: variant.colorHex }}
                  />
                  <span className="mt-1.5 block text-xs font-medium text-[#231F1D] truncate">
                    {variant.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {productType && (
                <span className="rounded-[4px] bg-[#F2ECE1] border border-[#DDD5C7] px-2.5 py-0.5 text-xs font-medium text-[#231F1D]">
                  {productType.name}
                </span>
              )}
              {relatedThemes.map((t) => (
                <Link
                  key={t.id}
                  href={`/tema/${t.slug}`}
                  className="rounded-[4px] px-2.5 py-0.5 text-xs font-semibold hover:underline"
                  style={{
                    backgroundColor: t.palette.bg,
                    color: t.palette.ink,
                    border: "1px solid #DDD5C7",
                  }}
                >
                  Tema: {t.name}
                </Link>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="flex items-center gap-1 text-[#8A5800]">
                <StarIcon filled={product.ratingCount > 0} className="w-4 h-4" />
                <span className="font-semibold text-[#231F1D] tabular-nums">
                  {product.ratingCount > 0
                    ? `${product.ratingAvg.toFixed(1)} (${product.ratingCount} ulasan)`
                    : "Belum ada ulasan"}
                </span>
              </div>
              <span className="text-[#5C544B]">
                SKU:{" "}
                <span className="font-mono-code text-xs text-[#231F1D]">
                  {activeVariant.sku}
                </span>
              </span>
            </div>
          </div>

          <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[#231F1D] tabular-nums">
                {formatRupiah(activeVariant.price)}
              </span>
              {activeVariant.compareAtPrice && (
                <span className="text-sm text-[#5C544B] line-through tabular-nums">
                  {formatRupiah(activeVariant.compareAtPrice)}
                </span>
              )}
            </div>
            <p
              className={`text-xs font-semibold ${
                available > 0 ? "text-[#335443]" : "text-[#9E2A2B]"
              }`}
            >
              {available > 0
                ? `Stok tersedia: ${available} unit`
                : "Stok Habis untuk varian ini"}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#231F1D]">
              Pilih Varian: {activeVariant.name}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const selected = variant.id === activeVariant.id;
                const vStock = getAvailableStock(variant);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setQty(1);
                    }}
                    aria-pressed={selected}
                    className={`min-h-[44px] inline-flex items-center gap-2 rounded-[6px] border px-3 text-sm font-medium ${
                      selected
                        ? "border-[#A93B2A] bg-[#F2ECE1] text-[#231F1D]"
                        : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#FAF7F2]"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-[#231F1D]/40 shrink-0"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    <span>{variant.name}</span>
                    {vStock <= 0 && (
                      <span className="text-xs text-[#9E2A2B]">(Habis)</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Kurangi jumlah"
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
                  setQty((q) => Math.min(Math.max(1, available), q + 1))
                }
                aria-label="Tambah jumlah"
                className="min-h-[44px] min-w-[44px] text-base font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={available <= 0}
              onClick={() =>
                addToCart({
                  targetType: "product",
                  targetId: product.id,
                  variantId: activeVariant.id,
                  qty,
                })
              }
              className="flex-1 min-w-[180px] min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20] disabled:bg-[#DDD5C7] disabled:text-[#5C544B] disabled:cursor-not-allowed"
            >
              {available > 0 ? "Tambah ke Keranjang" : "Stok Habis"}
            </button>

            <button
              type="button"
              onClick={() =>
                toggleWishlist("product", product.id, activeVariant.id)
              }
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

          <div className="space-y-3 pt-2">
            <h2 className="font-display text-lg font-semibold text-[#231F1D]">
              Deskripsi &amp; Spesifikasi Teknis
            </h2>
            <p className="text-sm text-[#231F1D] leading-relaxed">
              {product.description}
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 text-xs">
              {product.specs.dimensions && (
                <div>
                  <dt className="text-[#5C544B]">Ukuran</dt>
                  <dd className="font-semibold text-[#231F1D]">
                    {product.specs.dimensions}
                  </dd>
                </div>
              )}
              {product.specs.paperWeight && (
                <div>
                  <dt className="text-[#5C544B]">Ketebalan Kertas</dt>
                  <dd className="font-semibold text-[#231F1D]">
                    {product.specs.paperWeight}
                  </dd>
                </div>
              )}
              {product.specs.sheetCount && (
                <div>
                  <dt className="text-[#5C544B]">Jumlah Halaman / Lembar</dt>
                  <dd className="font-semibold text-[#231F1D]">
                    {product.specs.sheetCount}
                  </dd>
                </div>
              )}
              {product.specs.material && (
                <div>
                  <dt className="text-[#5C544B]">Material</dt>
                  <dd className="font-semibold text-[#231F1D]">
                    {product.specs.material}
                  </dd>
                </div>
              )}
              {product.specs.tipSize && (
                <div>
                  <dt className="text-[#5C544B]">Ujung Pena</dt>
                  <dd className="font-semibold text-[#231F1D]">
                    {product.specs.tipSize}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[#5C544B]">Berat Pengiriman</dt>
                <dd className="font-semibold text-[#231F1D]">
                  {product.weightGrams} gram
                </dd>
              </div>
            </dl>
          </div>

          {containingBundles.length > 0 && (
            <div className="rounded-[4px] border border-[#335443] bg-[#F2ECE1] p-4 space-y-2">
              <p className="text-sm font-semibold text-[#231F1D]">
                Tersedia dalam paket bundle lebih hemat:
              </p>
              <div className="flex flex-wrap gap-2">
                {containingBundles.map((b) => (
                  <Link
                    key={b.id}
                    href={`/bundle/${b.slug}`}
                    className="min-h-[44px] inline-flex items-center rounded-[6px] bg-[#335443] px-3.5 text-xs font-semibold text-white hover:opacity-95"
                  >
                    {b.name} ({formatRupiah(b.bundlePrice)})
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {sameThemeProducts.length > 0 && (
        <section
          aria-labelledby="lengkapi-tema-heading"
          className="mt-14 border-t border-[#DDD5C7] pt-10 space-y-5"
        >
          <h2
            id="lengkapi-tema-heading"
            className="font-display text-2xl font-semibold text-[#231F1D]"
          >
            Lengkapi Tema Ini
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sameThemeProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {containingBundles.length > 0 && (
        <section
          aria-labelledby="bundle-terkait-heading"
          className="mt-12 border-t border-[#DDD5C7] pt-10 space-y-5"
        >
          <h2
            id="bundle-terkait-heading"
            className="font-display text-2xl font-semibold text-[#231F1D]"
          >
            Paket Bundle yang Memuat Produk Ini
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {containingBundles.map((bundle) => (
              <BundleCard key={bundle.id} bundle={bundle} />
            ))}
          </div>
        </section>
      )}

      <ReviewSection targetType="product" targetId={product.id} />
    </div>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useMemo, useState } from "react";
import { BundleCard, ProductCard } from "@/components/CatalogCards";
import { ThemeMotifBackdrop } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";
import {
  getProductAvailableStock,
  getProductPriceRange,
} from "@/lib/business-rules";

export default function ThemeDetailPage() {
  const params = useParams<{ slug: string }>();
  const { state } = useStore();
  const [selectedTypeId, setSelectedTypeId] = useState<string>("all");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<
    "terlaris" | "terbaru" | "harga_naik" | "harga_turun" | "rating"
  >("terlaris");

  const theme = state.themes.find(
    (t) => t.slug === params.slug && t.active
  );

  const themeBundles = useMemo(() => {
    if (!theme) return [];
    return state.bundles.filter(
      (b) => b.status === "active" && b.themeIds.includes(theme.id)
    );
  }, [state.bundles, theme]);

  const themeProducts = useMemo(() => {
    if (!theme) return [];
    let list = state.products.filter(
      (p) => p.status === "active" && p.themeIds.includes(theme.id)
    );
    if (selectedTypeId !== "all") {
      list = list.filter((p) => p.typeId === selectedTypeId);
    }
    if (onlyInStock) {
      list = list.filter((p) => getProductAvailableStock(p) > 0);
    }
    list = [...list].sort((a, b) => {
      if (sortBy === "terbaru") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === "harga_naik") {
        return getProductPriceRange(a).min - getProductPriceRange(b).min;
      }
      if (sortBy === "harga_turun") {
        return getProductPriceRange(b).min - getProductPriceRange(a).min;
      }
      if (sortBy === "rating") {
        return b.ratingAvg - a.ratingAvg;
      }
      return b.soldCount - a.soldCount;
    });
    return list;
  }, [state.products, theme, selectedTypeId, onlyInStock, sortBy]);

  if (!theme) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
          Tema tidak ditemukan
        </h1>
        <p className="text-sm text-[#5C544B]">
          Tema yang Anda cari mungkin tidak aktif atau alamat tautan berubah.
        </p>
        <Link
          href="/tema"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
        >
          Kembali ke Daftar Tema
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <section
        className="border-b border-[#DDD5C7]"
        style={{
          backgroundColor: theme.palette.bg,
          color: theme.palette.ink,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <nav aria-label="Breadcrumb" className="text-xs opacity-85">
              <Link href="/" className="hover:underline">
                Beranda
              </Link>{" "}
              /{" "}
              <Link href="/tema" className="hover:underline">
                Tema
              </Link>{" "}
              / <span>{theme.name}</span>
            </nav>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold">
              Tema {theme.name}
            </h1>
            <p className="text-base font-medium">{theme.tagline}</p>
            <p className="text-sm opacity-90 leading-relaxed">
              {theme.description}
            </p>
          </div>
          <ThemeMotifBackdrop
            artwork={theme.artwork}
            accent={theme.palette.accent}
            ink={theme.palette.ink}
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-12">
        {themeBundles.length > 0 && (
          <section aria-labelledby="bundle-tema-heading" className="space-y-4">
            <h2
              id="bundle-tema-heading"
              className="font-display text-2xl font-semibold text-[#231F1D]"
            >
              Bundle Bertema {theme.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {themeBundles.map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} />
              ))}
            </div>
          </section>
        )}

        <section aria-labelledby="produk-tema-heading" className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2
              id="produk-tema-heading"
              className="font-display text-2xl font-semibold text-[#231F1D]"
            >
              Produk dalam Tema Ini ({themeProducts.length})
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Filter jenis produk"
                value={selectedTypeId}
                onChange={(e) => setSelectedTypeId(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
              >
                <option value="all">Semua Jenis Produk</option>
                {state.productTypes.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.name}
                  </option>
                ))}
              </select>

              <label className="min-h-[44px] inline-flex items-center gap-2 rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="w-4 h-4 accent-[#A93B2A]"
                />
                <span>Stok tersedia saja</span>
              </label>

              <select
                aria-label="Urutkan produk"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "terlaris"
                      | "terbaru"
                      | "harga_naik"
                      | "harga_turun"
                      | "rating"
                  )
                }
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
              >
                <option value="terlaris">Terlaris</option>
                <option value="terbaru">Terbaru</option>
                <option value="harga_naik">Harga Terendah</option>
                <option value="harga_turun">Harga Tertinggi</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </div>

          {themeProducts.length === 0 ? (
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center space-y-3">
              <p className="text-base font-medium text-[#231F1D]">
                Tidak ada produk yang cocok dengan filter tersebut.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedTypeId("all");
                  setOnlyInStock(false);
                }}
                className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {themeProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { ProductCard } from "@/components/CatalogCards";
import { useStore } from "@/components/StoreProvider";
import {
  formatRupiah,
  getProductAvailableStock,
  getProductPriceRange,
} from "@/lib/business-rules";

const ITEMS_PER_PAGE = 8;

export default function ProductsCatalogPage() {
  const { state } = useStore();
  const [selectedThemeId, setSelectedThemeId] = useState("all");
  const [selectedTypeId, setSelectedTypeId] = useState("all");
  const [maxPrice, setMaxPrice] = useState(150000);
  const [minRating, setMinRating] = useState(0);
  const [colorFilter, setColorFilter] = useState("all");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<
    "terbaru" | "terlaris" | "harga_naik" | "harga_turun" | "rating"
  >("terlaris");
  const [page, setPage] = useState(1);

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.status === "active"),
    [state.products]
  );

  const availableColors = useMemo(() => {
    const names = new Set<string>();
    for (const p of activeProducts) {
      for (const v of p.variants) {
        names.add(v.name);
      }
    }
    return Array.from(names).sort();
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    let list = activeProducts.filter((product) => {
      if (
        selectedThemeId !== "all" &&
        !product.themeIds.includes(selectedThemeId)
      ) {
        return false;
      }
      if (selectedTypeId !== "all" && product.typeId !== selectedTypeId) {
        return false;
      }
      const price = getProductPriceRange(product).min;
      if (price > maxPrice) return false;
      if (minRating > 0 && product.ratingAvg < minRating) return false;
      if (onlyInStock && getProductAvailableStock(product) <= 0) return false;
      if (
        colorFilter !== "all" &&
        !product.variants.some((v) => v.name === colorFilter)
      ) {
        return false;
      }
      return true;
    });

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
  }, [
    activeProducts,
    selectedThemeId,
    selectedTypeId,
    maxPrice,
    minRating,
    onlyInStock,
    colorFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const resetAllFilters = () => {
    setSelectedThemeId("all");
    setSelectedTypeId("all");
    setMaxPrice(150000);
    setMinRating(0);
    setColorFilter("all");
    setOnlyInStock(false);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
            Semua Produk Alat Tulis
          </h1>
          <p className="text-sm text-[#5C544B] mt-1">
            Saring produk berdasarkan tema visual, jenis barang, rentang harga,
            rating, warna varian, dan ketersediaan stok.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-catalog" className="text-sm text-[#5C544B]">
            Urutkan:
          </label>
          <select
            id="sort-catalog"
            value={sortBy}
            onChange={(e) => {
              setSortBy(
                e.target.value as
                  | "terbaru"
                  | "terlaris"
                  | "harga_naik"
                  | "harga_turun"
                  | "rating"
              );
              setPage(1);
            }}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside
          aria-label="Filter produk"
          className="lg:col-span-3 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#231F1D]">
              Filter
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-[44px] px-2 text-xs font-semibold text-[#A93B2A] hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-theme"
              className="block text-xs font-semibold text-[#231F1D]"
            >
              Tema
            </label>
            <select
              id="filter-theme"
              value={selectedThemeId}
              onChange={(e) => {
                setSelectedThemeId(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
            >
              <option value="all">Semua Tema</option>
              {state.themes
                .filter((t) => t.active)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-type"
              className="block text-xs font-semibold text-[#231F1D]"
            >
              Jenis Produk
            </label>
            <select
              id="filter-type"
              value={selectedTypeId}
              onChange={(e) => {
                setSelectedTypeId(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
            >
              <option value="all">Semua Jenis</option>
              {state.productTypes.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pt.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-max-price"
              className="block text-xs font-semibold text-[#231F1D]"
            >
              Harga Maksimal: {formatRupiah(maxPrice)}
            </label>
            <input
              id="filter-max-price"
              type="range"
              min={25000}
              max={150000}
              step={5000}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full accent-[#A93B2A]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-rating"
              className="block text-xs font-semibold text-[#231F1D]"
            >
              Rating Minimum
            </label>
            <select
              id="filter-rating"
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
            >
              <option value={0}>Semua Rating</option>
              <option value={4}>4 Bintang ke atas</option>
              <option value={4.5}>4.5 Bintang ke atas</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filter-variant"
              className="block text-xs font-semibold text-[#231F1D]"
            >
              Varian / Warna
            </label>
            <select
              id="filter-variant"
              value={colorFilter}
              onChange={(e) => {
                setColorFilter(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
            >
              <option value="all">Semua Varian</option>
              {availableColors.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <label className="min-h-[44px] flex items-center gap-2.5 text-sm text-[#231F1D] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => {
                setOnlyInStock(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 accent-[#A93B2A]"
            />
            <span>Hanya yang tersedia (stok &gt; 0)</span>
          </label>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <p className="text-sm text-[#5C544B]">
            Menampilkan {filteredProducts.length} produk
          </p>

          {paginated.length === 0 ? (
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center space-y-3">
              <p className="text-base font-semibold text-[#231F1D]">
                Tidak ada produk yang memenuhi kriteria filter Anda.
              </p>
              <p className="text-sm text-[#5C544B]">
                Coba naikkan batas harga atau reset filter untuk melihat seluruh
                koleksi Paperie.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginated.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Halaman katalog produk"
              className="flex items-center justify-center gap-2 pt-2"
            >
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pNum) => (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setPage(pNum)}
                    aria-current={pNum === safePage ? "page" : undefined}
                    className={`min-h-[44px] min-w-[44px] rounded-[6px] border text-sm font-semibold tabular-nums ${
                      pNum === safePage
                        ? "border-[#231F1D] bg-[#231F1D] text-white"
                        : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#F2ECE1]"
                    }`}
                  >
                    {pNum}
                  </button>
                )
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

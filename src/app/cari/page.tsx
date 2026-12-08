"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import { BundleCard, ProductCard } from "@/components/CatalogCards";
import { SearchIcon } from "@/components/Icons";
import { useStore } from "@/components/StoreProvider";

function isFuzzyTokenMatch(haystack: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const h = haystack.toLowerCase();
  if (h.includes(q)) return true;
  if (q.length < 4) return false;

  const words = h.split(/\s+/);
  for (const word of words) {
    if (Math.abs(word.length - q.length) > 1) continue;
    let diffs = 0;
    const minLen = Math.min(word.length, q.length);
    for (let i = 0; i < minLen; i += 1) {
      if (word[i] !== q[i]) diffs += 1;
      if (diffs > 1) break;
    }
    diffs += Math.abs(word.length - q.length);
    if (diffs <= 1) return true;
  }
  return false;
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { state } = useStore();
  const initialQuery = searchParams.get("q") ?? "";
  const [inputQuery, setInputQuery] = useState(initialQuery);

  useEffect(() => {
    setInputQuery(initialQuery);
  }, [initialQuery]);

  const activeQuery = initialQuery.trim();

  const matchedThemes = useMemo(() => {
    if (!activeQuery) return [];
    return state.themes.filter(
      (t) =>
        t.active &&
        isFuzzyTokenMatch(`${t.name} ${t.tagline} ${t.description}`, activeQuery)
    );
  }, [state.themes, activeQuery]);

  const matchedBundles = useMemo(() => {
    if (!activeQuery) return [];
    return state.bundles.filter((b) => {
      if (b.status !== "active") return false;
      const themeNames = state.themes
        .filter((t) => b.themeIds.includes(t.id))
        .map((t) => t.name)
        .join(" ");
      return isFuzzyTokenMatch(
        `${b.name} ${b.description} ${themeNames}`,
        activeQuery
      );
    });
  }, [state.bundles, state.themes, activeQuery]);

  const matchedProducts = useMemo(() => {
    if (!activeQuery) return [];
    return state.products.filter((p) => {
      if (p.status !== "active") return false;
      const themeNames = state.themes
        .filter((t) => p.themeIds.includes(t.id))
        .map((t) => t.name)
        .join(" ");
      const typeName =
        state.productTypes.find((pt) => pt.id === p.typeId)?.name ?? "";
      return isFuzzyTokenMatch(
        `${p.name} ${p.description} ${themeNames} ${typeName}`,
        activeQuery
      );
    });
  }, [state.products, state.themes, state.productTypes, activeQuery]);

  const popularProducts = useMemo(
    () =>
      [...state.products]
        .filter((p) => p.status === "active")
        .sort((a, b) => b.soldCount - a.soldCount)
        .slice(0, 4),
    [state.products]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      inputQuery.trim()
        ? `/cari?q=${encodeURIComponent(inputQuery.trim())}`
        : "/cari"
    );
  };

  const totalMatches =
    matchedThemes.length + matchedBundles.length + matchedProducts.length;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
          Cari Produk &amp; Tema
        </h1>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <label htmlFor="page-search-input" className="sr-only">
            Kata kunci pencarian
          </label>
          <input
            id="page-search-input"
            type="search"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Cari notebook, washi, cottagecore, planner..."
            className="flex-1 min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3.5 text-sm text-[#231F1D]"
          />
          <button
            type="submit"
            className="min-h-[44px] inline-flex items-center gap-2 rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
          >
            <SearchIcon className="w-4 h-4" />
            <span>Cari</span>
          </button>
        </form>
      </div>

      {!activeQuery ? (
        <div className="space-y-6">
          <p className="text-sm text-[#5C544B]">
            Masukkan kata kunci nama produk, jenis barang, atau tema visual.
          </p>
          <div className="flex flex-wrap gap-2">
            {state.themes
              .filter((t) => t.active)
              .map((t) => (
                <Link
                  key={t.id}
                  href={`/cari?q=${encodeURIComponent(t.name)}`}
                  className="min-h-[44px] inline-flex items-center rounded-full border border-[#7A7065] bg-[#FFFFFF] px-4 text-sm font-medium text-[#231F1D] hover:bg-[#F2ECE1]"
                >
                  {t.name}
                </Link>
              ))}
          </div>
        </div>
      ) : totalMatches === 0 ? (
        <div className="space-y-8">
          <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              Tidak ditemukan hasil untuk &ldquo;{activeQuery}&rdquo;
            </h2>
            <p className="text-sm text-[#5C544B]">
              Coba ejaan lain atau jelajahi tema populer di bawah ini.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {state.themes
                .filter((t) => t.active)
                .map((t) => (
                  <Link
                    key={t.id}
                    href={`/tema/${t.slug}`}
                    className="min-h-[44px] inline-flex items-center rounded-[6px] border border-[#7A7065] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                  >
                    Tema {t.name}
                  </Link>
                ))}
            </div>
          </div>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#231F1D]">
              Produk Terlaris untuk Dicoba
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {popularProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-10">
          <p className="text-sm text-[#5C544B]">
            Menampilkan {totalMatches} hasil untuk &ldquo;{activeQuery}&rdquo;.
          </p>

          {matchedThemes.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                Tema Terkait
              </h2>
              <div className="flex flex-wrap gap-3">
                {matchedThemes.map((t) => (
                  <Link
                    key={t.id}
                    href={`/tema/${t.slug}`}
                    className="min-h-[44px] inline-flex items-center rounded-[6px] border border-[#7A7065] px-4 text-sm font-semibold"
                    style={{ backgroundColor: t.palette.bg, color: t.palette.ink }}
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {matchedBundles.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                Bundle Cocok ({matchedBundles.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchedBundles.map((b) => (
                  <BundleCard key={b.id} bundle={b} />
                ))}
              </div>
            </section>
          )}

          {matchedProducts.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                Produk Cocok ({matchedProducts.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {matchedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
          Memuat pencarian...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

"use client";

import Link from "next/link";
import React, { useMemo } from "react";
import { ThemeMotifBackdrop } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";

export default function ThemesDirectoryPage() {
  const { state } = useStore();
  const themes = useMemo(
    () =>
      [...state.themes]
        .filter((t) => t.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.themes]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
          Semua Tema Visual Paperie
        </h1>
        <p className="text-base text-[#5C544B]">
          Pilih suasana yang ingin Anda bangun di halaman jurnal atau meja kerja.
          Produk satuan bisa muncul di lebih dari satu tema bila warnanya saling
          melengkapi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {themes.map((theme) => {
          const products = state.products.filter(
            (p) => p.status === "active" && p.themeIds.includes(theme.id)
          );
          const bundles = state.bundles.filter(
            (b) => b.status === "active" && b.themeIds.includes(theme.id)
          );
          return (
            <article
              key={theme.id}
              className="rounded-[4px] border border-[#DDD5C7] p-6 flex flex-col justify-between gap-5"
              style={{
                backgroundColor: theme.palette.bg,
                color: theme.palette.ink,
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="font-display text-2xl font-semibold">
                    {theme.name}
                  </h2>
                  <p className="text-sm font-medium opacity-95">
                    {theme.tagline}
                  </p>
                  <p className="text-sm opacity-85 leading-relaxed">
                    {theme.description}
                  </p>
                </div>
                <ThemeMotifBackdrop
                  artwork={theme.artwork}
                  accent={theme.palette.accent}
                  ink={theme.palette.ink}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-current/15">
                <span className="text-sm font-medium">
                  {products.length} produk satuan &middot; {bundles.length} paket
                  bundle
                </span>
                <Link
                  href={`/tema/${theme.slug}`}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] px-4 text-sm font-semibold"
                  style={{
                    backgroundColor: theme.palette.accent,
                    color: theme.palette.accentText,
                  }}
                >
                  Lihat Koleksi {theme.name}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

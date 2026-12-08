"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { BundleCard, ProductCard } from "@/components/CatalogCards";
import { StarIcon, VerifiedIcon } from "@/components/Icons";
import { ThemeMotifBackdrop } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";

export default function HomePage() {
  const { state, hydrated } = useStore();
  const [selectedHeroThemeSlug, setSelectedHeroThemeSlug] = useState("cottagecore");
  const [catalogTab, setCatalogTab] = useState<"terlaris" | "terbaru" | "semua">(
    "terlaris"
  );

  const activeThemes = useMemo(
    () =>
      [...state.themes]
        .filter((t) => t.active)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.themes]
  );

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.status === "active"),
    [state.products]
  );

  const activeBundles = useMemo(
    () => state.bundles.filter((b) => b.status === "active"),
    [state.bundles]
  );

  const heroTheme =
    activeThemes.find((t) => t.slug === selectedHeroThemeSlug) ?? activeThemes[0];

  const activeBanner = state.banners.find((b) => b.active);

  const tabbedProducts = useMemo(() => {
    const list = [...activeProducts];
    if (catalogTab === "terlaris") {
      return list.sort((a, b) => b.soldCount - a.soldCount).slice(0, 8);
    }
    if (catalogTab === "terbaru") {
      return list
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 8);
    }
    return list.slice(0, 8);
  }, [activeProducts, catalogTab]);

  const highlightedReviews = useMemo(() => {
    return state.reviews
      .filter((r) => r.status === "approved")
      .slice(0, 3);
  }, [state.reviews]);

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#231F1D] leading-[1.15]">
              Alat tulis dan perlengkapan journaling yang serasi dalam satu tema.
            </h1>
            <p className="text-base sm:text-lg text-[#5C544B] max-w-2xl leading-relaxed">
              Di Paperie, notebook, stiker, washi tape, dan pena tidak sekadar
              dikelompokkan menurut jenis barang, melainkan ditata berdasarkan
              suasana dan palet warna agar halaman jurnal Anda rapi tanpa
              menebak kecocokan.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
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
                Lihat Bundle Hemat
              </Link>
            </div>

            {activeBanner && (
              <div className="mt-6 rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#335443]">
                    {activeBanner.eyebrow}
                  </p>
                  <p className="text-sm font-medium text-[#231F1D] mt-0.5">
                    {activeBanner.title}
                  </p>
                </div>
                <Link
                  href={activeBanner.ctaHref}
                  className="min-h-[44px] shrink-0 inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#FAF7F2]"
                >
                  {activeBanner.ctaLabel}
                </Link>
              </div>
            )}
          </div>

          {heroTheme && (
            <div className="lg:col-span-5 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5C544B]">
                  Pratinjau Dunia Tema
                </span>
                <span className="text-xs text-[#5C544B] tabular-nums">
                  {activeThemes.length} tema aktif
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeThemes.map((theme) => {
                  const selected = theme.slug === heroTheme.slug;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => setSelectedHeroThemeSlug(theme.slug)}
                      aria-pressed={selected}
                      className={`min-h-[44px] rounded-full px-3.5 text-xs font-medium border transition-colors ${
                        selected
                          ? "border-[#231F1D] bg-[#231F1D] text-white"
                          : "border-[#7A7065] bg-[#FAF7F2] text-[#231F1D] hover:bg-[#F2ECE1]"
                      }`}
                    >
                      {theme.name}
                    </button>
                  );
                })}
              </div>

              <div
                className="rounded-[4px] border p-5 space-y-3 transition-colors"
                style={{
                  backgroundColor: heroTheme.palette.bg,
                  color: heroTheme.palette.ink,
                  borderColor: "#7A7065",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold">
                      {heroTheme.name}
                    </h2>
                    <p className="text-sm mt-1 opacity-90">{heroTheme.tagline}</p>
                  </div>
                  <ThemeMotifBackdrop
                    artwork={heroTheme.artwork}
                    accent={heroTheme.palette.accent}
                    ink={heroTheme.palette.ink}
                  />
                </div>
                <p className="text-xs leading-relaxed opacity-90">
                  {heroTheme.description}
                </p>
                <div className="pt-1">
                  <Link
                    href={`/tema/${heroTheme.slug}`}
                    className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] px-4 text-xs font-semibold"
                    style={{
                      backgroundColor: heroTheme.palette.accent,
                      color: heroTheme.palette.accentText,
                    }}
                  >
                    Masuk ke Tema {heroTheme.name}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="jelajahi-tema-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6 py-10 border-t border-[#DDD5C7]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2
              id="jelajahi-tema-heading"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#231F1D]"
            >
              Jelajahi Berdasarkan Tema
            </h2>
            <p className="text-sm text-[#5C544B] mt-1">
              Setiap halaman tema memiliki kurasi produk dan paket bundle dengan
              palet warna senada.
            </p>
          </div>
          <Link
            href="/tema"
            className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#A93B2A] hover:underline"
          >
            Lihat seluruh tema
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeThemes.map((theme) => {
            const productCount = activeProducts.filter((p) =>
              p.themeIds.includes(theme.id)
            ).length;
            const bundleCount = activeBundles.filter((b) =>
              b.themeIds.includes(theme.id)
            ).length;
            return (
              <Link
                key={theme.id}
                href={`/tema/${theme.slug}`}
                className="group rounded-[4px] border border-[#DDD5C7] p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[#231F1D]"
                style={{
                  backgroundColor: theme.palette.bg,
                  color: theme.palette.ink,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-semibold group-hover:underline">
                      {theme.name}
                    </h3>
                    <p className="text-sm mt-1.5 opacity-90">{theme.tagline}</p>
                  </div>
                  <ThemeMotifBackdrop
                    artwork={theme.artwork}
                    accent={theme.palette.accent}
                    ink={theme.palette.ink}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-medium pt-2 border-t border-current/15">
                  <span>
                    {productCount} produk, {bundleCount} bundle
                  </span>
                  <span
                    className="rounded-[4px] px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: theme.palette.accent,
                      color: theme.palette.accentText,
                    }}
                  >
                    Buka tema
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="bundle-pilihan-heading"
        className="bg-[#F2ECE1] border-y border-[#DDD5C7] py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2
                id="bundle-pilihan-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#231F1D]"
              >
                Bundle Stationery Pilihan
              </h2>
              <p className="text-sm text-[#5C544B] mt-1">
                Paket siap pakai lebih hemat daripada beli satuan. Stok bundle
                mengikuti ketersediaan komponen di dalamnya secara otomatis.
              </p>
            </div>
            <Link
              href="/bundle"
              className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#A93B2A] hover:underline"
            >
              Semua paket bundle
            </Link>
          </div>

          {!hydrated ? (
            <p className="text-sm text-[#5C544B]">Memuat paket bundle...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {activeBundles.map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="katalog-produk-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6 py-12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2
              id="katalog-produk-heading"
              className="font-display text-2xl sm:text-3xl font-semibold text-[#231F1D]"
            >
              Kurasi Alat Tulis Satuan
            </h2>
            <p className="text-sm text-[#5C544B] mt-1">
              Lengkapi kebutuhan kertas, pulpen, stiker, dan washi tape sesuai
              meja kerja atau jurnal Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "terlaris", label: "Terlaris" },
                { key: "terbaru", label: "Terbaru" },
                { key: "semua", label: "Semua" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCatalogTab(tab.key)}
                aria-pressed={catalogTab === tab.key}
                className={`min-h-[44px] px-4 rounded-[6px] text-xs font-semibold border ${
                  catalogTab === tab.key
                    ? "border-[#231F1D] bg-[#231F1D] text-white"
                    : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#F2ECE1]"
                }`}
              >
                {tab.label}
              </button>
            ))}
            <Link
              href="/produk"
              className="min-h-[44px] inline-flex items-center px-3 text-sm font-semibold text-[#A93B2A] hover:underline"
            >
              Filter lengkap
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tabbedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section
        aria-labelledby="ulasan-terbaru-heading"
        className="mx-auto max-w-7xl px-4 sm:px-6 py-10 border-t border-[#DDD5C7]"
      >
        <div className="mb-6">
          <h2
            id="ulasan-terbaru-heading"
            className="font-display text-2xl font-semibold text-[#231F1D]"
          >
            Catatan dari Pembeli Terverifikasi
          </h2>
          <p className="text-sm text-[#5C544B] mt-1">
            Ditampilkan langsung dari ulasan yang telah disetujui pada katalog
            contoh Paperie.
          </p>
        </div>

        {highlightedReviews.length === 0 ? (
          <p className="text-sm text-[#5C544B]">Belum ada ulasan disetujui.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {highlightedReviews.map((rev) => {
              const targetProduct =
                rev.targetType === "product"
                  ? state.products.find((p) => p.id === rev.targetId)
                  : undefined;
              const targetBundle =
                rev.targetType === "bundle"
                  ? state.bundles.find((b) => b.id === rev.targetId)
                  : undefined;
              const href = targetProduct
                ? `/produk/${targetProduct.slug}`
                : targetBundle
                ? `/bundle/${targetBundle.slug}`
                : "/produk";
              const targetName =
                targetProduct?.name ?? targetBundle?.name ?? "Produk Paperie";

              return (
                <article
                  key={rev.id}
                  className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#335443] px-2 py-0.5 text-[11px] font-semibold text-white">
                        <VerifiedIcon className="w-3.5 h-3.5" />
                        Pembeli Terverifikasi
                      </span>
                      <div className="flex items-center gap-0.5 text-[#8A5800]">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <StarIcon
                            key={s}
                            filled={s <= rev.rating}
                            className="w-3.5 h-3.5"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-[#231F1D] leading-relaxed">
                      &ldquo;{rev.text}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DDD5C7] flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#5C544B]">
                      {rev.authorDisplay}
                    </span>
                    <Link
                      href={href}
                      className="font-semibold text-[#A93B2A] hover:underline truncate max-w-[180px]"
                    >
                      {targetName}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

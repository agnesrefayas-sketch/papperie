"use client";

import React, { useMemo, useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  computeBundleSavings,
  computeBundleStock,
  formatRupiah,
  getAvailableStock,
  indexVariantsById,
} from "@/lib/business-rules";
import { exportCatalogCsv } from "@/lib/store";
import type { Bundle, BundleItem, Product, Theme } from "@/lib/types";

export function AdminCatalogPanel({
  activeTab,
}: {
  activeTab: "produk" | "tema" | "bundle";
}) {
  const {
    state,
    adminUpsertProduct,
    adminAdjustStock,
    adminUpsertTheme,
    adminUpsertBundle,
    adminImportCsv,
    notify,
  } = useStore();

  const variantIndex = useMemo(
    () => indexVariantsById(state.products),
    [state.products]
  );

  const [prodName, setProdName] = useState("");
  const [prodSku, setProdSku] = useState("");
  const [prodPrice, setProdPrice] = useState("45000");
  const [prodStock, setProdStock] = useState("20");
  const [prodTypeId, setProdTypeId] = useState(state.productTypes[0]?.id ?? "");
  const [prodThemeId, setProdThemeId] = useState(state.themes[0]?.id ?? "");
  const [csvInput, setCsvInput] = useState(
    "name,sku,price,stock,themeSlug,typeSlug\nKertas Craft Memo A6,PPR-MEM-10,22000,25,retro-vintage,jurnal-kit"
  );

  const [themeName, setThemeName] = useState("");
  const [themeTagline, setThemeTagline] = useState("");
  const [themeBg, setThemeBg] = useState("#F3EFE4");
  const [themeInk, setThemeInk] = useState("#231F1D");

  const [bundleName, setBundleName] = useState("");
  const [bundlePrice, setBundlePrice] = useState("115000");
  const [bundleThemeId, setBundleThemeId] = useState(state.themes[0]?.id ?? "");
  const [bundleItems, setBundleItems] = useState<BundleItem[]>([]);

  const selectedBundleDraftSavings = useMemo(() => {
    return computeBundleSavings(
      {
        bundlePrice: Number(bundlePrice) || 0,
        items: bundleItems,
      },
      variantIndex
    );
  }, [bundlePrice, bundleItems, variantIndex]);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodSku.trim()) return;
    const id = `prod-${Date.now().toString(36)}`;
    const slug = `${prodName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-3)}`;

    const product: Product = {
      id,
      name: prodName.trim(),
      slug,
      description: `${prodName.trim()} ditambahkan melalui panel admin Paperie.`,
      specs: { material: "Kertas Stationery Kurasi" },
      weightGrams: 150,
      typeId: prodTypeId || state.productTypes[0].id,
      themeIds: [prodThemeId || state.themes[0].id],
      artwork: "notebook",
      variants: [
        {
          id: `var-${Date.now().toString(36)}`,
          productId: id,
          sku: prodSku.trim().toUpperCase(),
          name: "Standar",
          colorHex: "#4A5D44",
          price: Math.max(1000, Number(prodPrice) || 45000),
          stock: Math.max(0, Number(prodStock) || 0),
          reservedStock: 0,
        },
      ],
      status: "active",
      badge: "baru",
      soldCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      createdAt: new Date().toISOString(),
    };
    adminUpsertProduct(product);
    setProdName("");
    setProdSku("");
  };

  const handleExportCsv = () => {
    const csv = exportCatalogCsv(state);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "paperie-katalog.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Katalog diekspor ke paperie-katalog.csv.", "success");
  };

  const handleCreateTheme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!themeName.trim()) return;
    const slug = themeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const nextTheme: Theme = {
      id: `theme-${Date.now().toString(36)}`,
      name: themeName.trim(),
      slug,
      tagline: themeTagline.trim() || "Kurasi tema alat tulis Paperie.",
      description:
        themeTagline.trim() || "Tema baru ditambahkan oleh pengelola toko.",
      palette: {
        bg: themeBg,
        ink: themeInk,
        accent: "#335443",
        accentText: "#FFFFFF",
      },
      artwork: "botanical",
      sortOrder: state.themes.length + 1,
      active: true,
    };
    adminUpsertTheme(nextTheme);
    setThemeName("");
    setThemeTagline("");
  };

  const toggleBundleComponent = (productId: string, variantId: string) => {
    setBundleItems((prev) => {
      const exists = prev.some((i) => i.variantId === variantId);
      if (exists) return prev.filter((i) => i.variantId !== variantId);
      return [...prev, { productId, variantId, qty: 1 }];
    });
  };

  const handleCreateBundle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bundleName.trim()) return;
    const bundle: Bundle = {
      id: `bundle-${Date.now().toString(36)}`,
      name: bundleName.trim(),
      slug: `${bundleName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${Date.now().toString(36).slice(-3)}`,
      description: `Paket bundle berisi ${bundleItems.length} komponen terkurasi.`,
      themeIds: [bundleThemeId || state.themes[0].id],
      bundlePrice: Math.max(1000, Number(bundlePrice) || 100000),
      items: bundleItems,
      isGiftSet: true,
      status: "active",
      soldCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      createdAt: new Date().toISOString(),
    };
    const res = adminUpsertBundle(bundle);
    if (!res.ok) {
      notify(res.error ?? "Gagal membuat bundle.", "error");
      return;
    }
    setBundleName("");
    setBundleItems([]);
  };

  if (activeTab === "produk") {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-7 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              Tambah Produk Baru (FR-ADM-02)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Nama produk *"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
              />
              <input
                type="text"
                required
                placeholder="SKU unik *"
                value={prodSku}
                onChange={(e) => setProdSku(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm uppercase"
              />
              <input
                type="number"
                min={1000}
                placeholder="Harga IDR"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
              />
              <input
                type="number"
                min={0}
                placeholder="Stok awal"
                value={prodStock}
                onChange={(e) => setProdStock(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
              />
              <select
                value={prodTypeId}
                onChange={(e) => setProdTypeId(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
              >
                {state.productTypes.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    Jenis: {pt.name}
                  </option>
                ))}
              </select>
              <select
                value={prodThemeId}
                onChange={(e) => setProdThemeId(e.target.value)}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
              >
                {state.themes.map((t) => (
                  <option key={t.id} value={t.id}>
                    Tema: {t.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
            >
              Simpan Produk ke Katalog
            </button>
          </form>

          <div className="lg:col-span-5 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                Impor / Ekspor CSV (FR-ADM-08)
              </h2>
              <button
                type="button"
                onClick={handleExportCsv}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-xs font-semibold text-[#231F1D]"
              >
                Ekspor CSV
              </button>
            </div>
            <textarea
              rows={4}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-full rounded-[6px] border border-[#7A7065] p-2.5 text-xs font-mono-code"
            />
            <button
              type="button"
              onClick={() => {
                const res = adminImportCsv(csvInput);
                if (!res.ok && res.error) notify(res.error, "error");
              }}
              className="min-h-[44px] rounded-[6px] bg-[#231F1D] px-4 text-xs font-semibold text-white"
            >
              Impor Baris CSV
            </button>
          </div>
        </div>

        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#DDD5C7] bg-[#F2ECE1] text-xs font-semibold text-[#231F1D]">
                <th className="p-3">Produk &amp; SKU Varian</th>
                <th className="p-3">Harga</th>
                <th className="p-3">Stok (Reserved)</th>
                <th className="p-3">Status</th>
                <th className="p-3">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD5C7]">
              {state.products.map((product) =>
                product.variants.map((variant) => {
                  const avail = getAvailableStock(variant);
                  return (
                    <tr key={variant.id}>
                      <td className="p-3">
                        <p className="font-semibold text-[#231F1D]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#5C544B]">
                          {variant.name} &middot;{" "}
                          <span className="font-mono-code">{variant.sku}</span>
                        </p>
                      </td>
                      <td className="p-3 tabular-nums font-medium">
                        {formatRupiah(variant.price)}
                      </td>
                      <td className="p-3 tabular-nums">
                        <span
                          className={`font-semibold ${
                            avail <= 5 ? "text-[#9E2A2B]" : "text-[#335443]"
                          }`}
                        >
                          {avail} tersedia
                        </span>{" "}
                        <span className="text-xs text-[#5C544B]">
                          (total {variant.stock}, reserved {variant.reservedStock})
                        </span>
                      </td>
                      <td className="p-3 text-xs font-semibold">
                        {product.status === "active" ? "Aktif" : "Nonaktif"}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              adminAdjustStock(
                                product.id,
                                variant.id,
                                variant.stock + 5
                              )
                            }
                            className="min-h-[44px] rounded-[4px] border border-[#7A7065] px-3 text-xs font-semibold hover:bg-[#F2ECE1]"
                          >
                            +5 Stok
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              adminAdjustStock(
                                product.id,
                                variant.id,
                                Math.max(0, variant.stock - 1)
                              )
                            }
                            className="min-h-[44px] rounded-[4px] border border-[#7A7065] px-3 text-xs font-semibold hover:bg-[#F2ECE1]"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              adminUpsertProduct({
                                ...product,
                                status:
                                  product.status === "active"
                                    ? "inactive"
                                    : "active",
                              })
                            }
                            className="min-h-[44px] rounded-[4px] border border-[#7A7065] px-3 text-xs font-semibold hover:bg-[#F2ECE1]"
                          >
                            {product.status === "active"
                              ? "Nonaktifkan"
                              : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === "tema") {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreateTheme}
          className="lg:col-span-5 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Buat Tema Baru (FR-ADM-03)
          </h2>
          <input
            type="text"
            required
            placeholder="Nama tema (mis. Coastal Study)"
            value={themeName}
            onChange={(e) => setThemeName(e.target.value)}
            className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Tagline singkat tema"
            value={themeTagline}
            onChange={(e) => setThemeTagline(e.target.value)}
            className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">Warna Latar Banner</span>
              <input
                type="color"
                value={themeBg}
                onChange={(e) => setThemeBg(e.target.value)}
                className="w-full h-10 rounded-[4px] border border-[#7A7065]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">Warna Tinta Teks</span>
              <input
                type="color"
                value={themeInk}
                onChange={(e) => setThemeInk(e.target.value)}
                className="w-full h-10 rounded-[4px] border border-[#7A7065]"
              />
            </label>
          </div>
          <button
            type="submit"
            className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
          >
            Simpan Tema
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {state.themes.map((theme) => (
            <div
              key={theme.id}
              className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-[4px] border border-[#7A7065]"
                  style={{ backgroundColor: theme.palette.bg }}
                />
                <div>
                  <p className="font-semibold text-[#231F1D]">
                    #{theme.sortOrder} {theme.name}
                  </p>
                  <p className="text-xs text-[#5C544B]">{theme.tagline}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  adminUpsertTheme({ ...theme, active: !theme.active })
                }
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-xs font-semibold"
              >
                {theme.active ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleCreateBundle}
        className="lg:col-span-6 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4"
      >
        <h2 className="font-display text-xl font-semibold text-[#231F1D]">
          Rangkai Bundle Baru (FR-BND-01..04)
        </h2>
        <input
          type="text"
          required
          placeholder="Nama bundle *"
          value={bundleName}
          onChange={(e) => setBundleName(e.target.value)}
          className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="number"
            min={1000}
            value={bundlePrice}
            onChange={(e) => setBundlePrice(e.target.value)}
            placeholder="Harga bundle IDR"
            className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
          />
          <select
            value={bundleThemeId}
            onChange={(e) => setBundleThemeId(e.target.value)}
            className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
          >
            {state.themes.map((t) => (
              <option key={t.id} value={t.id}>
                Tema: {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto rounded-[4px] border border-[#DDD5C7] p-3">
          <p className="text-xs font-semibold text-[#5C544B]">
            Pilih minimal 2 varian produk:
          </p>
          {state.products
            .filter((p) => p.status === "active")
            .map((p) =>
              p.variants.map((v) => {
                const checked = bundleItems.some((i) => i.variantId === v.id);
                return (
                  <label
                    key={v.id}
                    className="flex items-center justify-between gap-2 py-1 text-xs cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleBundleComponent(p.id, v.id)}
                        className="w-4 h-4 accent-[#A93B2A]"
                      />
                      <span>
                        {p.name} ({v.name})
                      </span>
                    </span>
                    <span className="tabular-nums text-[#5C544B]">
                      {formatRupiah(v.price)}
                    </span>
                  </label>
                );
              })
            )}
        </div>

        <div className="rounded-[4px] bg-[#F2ECE1] p-3 text-xs space-y-1">
          <p>
            Total normal komponen:{" "}
            <strong className="tabular-nums">
              {formatRupiah(selectedBundleDraftSavings.normalTotal)}
            </strong>{" "}
            | Hemat:{" "}
            <strong className="tabular-nums text-[#335443]">
              {formatRupiah(selectedBundleDraftSavings.savingsAmount)} (
              {selectedBundleDraftSavings.savingsPercent}%)
            </strong>
          </p>
          {bundleItems.length >= 2 &&
            !selectedBundleDraftSavings.isValidDiscount && (
              <p className="font-semibold text-[#9E2A2B]">
                Peringatan (FR-BND-04): Harga bundle harus lebih rendah dari
                total harga satuan normal.
              </p>
            )}
        </div>

        <button
          type="submit"
          className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
        >
          Publikasikan Bundle
        </button>
      </form>

      <div className="lg:col-span-6 space-y-3">
        {state.bundles.map((bundle) => {
          const sav = computeBundleSavings(bundle, variantIndex);
          const stock = computeBundleStock(bundle, variantIndex);
          return (
            <div
              key={bundle.id}
              className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#231F1D]">
                    {bundle.name}
                  </h3>
                  <p className="text-xs text-[#5C544B]">
                    {bundle.items.length} item | Stok otomatis:{" "}
                    <strong>{stock} set</strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#231F1D] tabular-nums">
                    {formatRupiah(bundle.bundlePrice)}
                  </p>
                  <p className="text-xs text-[#335443] tabular-nums">
                    Hemat {sav.savingsPercent}%
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

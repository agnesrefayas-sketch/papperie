"use client";

import React, { useMemo, useState } from "react";
import { BundleCard } from "@/components/CatalogCards";
import { useStore } from "@/components/StoreProvider";

export default function BundleListPage() {
  const { state } = useStore();
  const [selectedThemeId, setSelectedThemeId] = useState("all");
  const [giftSetOnly, setGiftSetOnly] = useState(false);

  const bundles = useMemo(() => {
    return state.bundles.filter((b) => {
      if (b.status !== "active") return false;
      if (selectedThemeId !== "all" && !b.themeIds.includes(selectedThemeId)) {
        return false;
      }
      if (giftSetOnly && !b.isGiftSet) return false;
      return true;
    });
  }, [state.bundles, selectedThemeId, giftSetOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
            Bundle Stationery Hemat
          </h1>
          <p className="text-sm sm:text-base text-[#5C544B]">
            Setiap paket dirangkai agar warna dan fungsinya serasi, lengkap
            dengan rincian isi, harga satuan normal, dan stok real-time dari
            komponen penyusunnya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter tema bundle"
            value={selectedThemeId}
            onChange={(e) => setSelectedThemeId(e.target.value)}
            className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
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

          <label className="min-h-[44px] inline-flex items-center gap-2 rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D] cursor-pointer">
            <input
              type="checkbox"
              checked={giftSetOnly}
              onChange={(e) => setGiftSetOnly(e.target.checked)}
              className="w-4 h-4 accent-[#A93B2A]"
            />
            <span>Cocok untuk Hadiah (Gift Set)</span>
          </label>
        </div>
      </div>

      {bundles.length === 0 ? (
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center space-y-3">
          <p className="text-base font-medium text-[#231F1D]">
            Tidak ada paket bundle yang cocok dengan filter tersebut.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedThemeId("all");
              setGiftSetOnly(false);
            }}
            className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] px-4 text-sm font-semibold text-[#231F1D]"
          >
            Tampilkan Semua Bundle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {bundles.map((bundle) => (
            <BundleCard key={bundle.id} bundle={bundle} />
          ))}
        </div>
      )}
    </div>
  );
}

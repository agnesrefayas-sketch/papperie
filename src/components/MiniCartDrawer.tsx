"use client";

import Link from "next/link";
import React, { useEffect, useMemo } from "react";
import {
  formatRupiah,
  indexVariantsById,
} from "@/lib/business-rules";
import { CloseIcon, TrashIcon } from "./Icons";
import { BundleArtwork, ProductArtwork } from "./StationeryArt";
import { useStore } from "./StoreProvider";

export function MiniCartDrawer() {
  const {
    state,
    cart,
    miniCartOpen,
    setMiniCartOpen,
    updateCartQty,
    saveCartForLater,
  } = useStore();

  useEffect(() => {
    if (!miniCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMiniCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [miniCartOpen, setMiniCartOpen]);

  const variantIndex = useMemo(
    () => indexVariantsById(state.products),
    [state.products]
  );

  const subtotal = useMemo(() => {
    let sum = 0;
    for (const item of cart) {
      if (item.targetType === "product") {
        const entry = item.variantId ? variantIndex.get(item.variantId) : undefined;
        if (entry) sum += entry.variant.price * item.qty;
      } else {
        const bundle = state.bundles.find((b) => b.id === item.targetId);
        if (bundle) sum += bundle.bundlePrice * item.qty;
      }
    }
    return sum;
  }, [cart, variantIndex, state.bundles]);

  if (!miniCartOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#231F1D]/45"
      onClick={() => setMiniCartOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mini-cart-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FAF7F2] border-l border-[#DDD5C7] shadow-xl flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDD5C7] bg-[#FFFFFF]">
          <h2
            id="mini-cart-title"
            className="font-display text-xl font-semibold text-[#231F1D]"
          >
            Keranjang Belanja
          </h2>
          <button
            type="button"
            onClick={() => setMiniCartOpen(false)}
            aria-label="Tutup keranjang"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] text-[#231F1D] hover:bg-[#F2ECE1]"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 text-center space-y-3">
              <p className="text-base font-medium text-[#231F1D]">
                Keranjang Anda masih kosong.
              </p>
              <p className="text-sm text-[#5C544B]">
                Mulai jelajahi produk berdasarkan tema atau pilih paket bundle hemat.
              </p>
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  href="/tema"
                  onClick={() => setMiniCartOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-4 text-sm font-semibold text-white hover:bg-[#8B2E20]"
                >
                  Jelajahi Tema
                </Link>
                <Link
                  href="/bundle"
                  onClick={() => setMiniCartOpen(false)}
                  className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                >
                  Lihat Bundle Stationery
                </Link>
              </div>
            </div>
          ) : (
            cart.map((item) => {
              if (item.targetType === "product") {
                const entry = item.variantId
                  ? variantIndex.get(item.variantId)
                  : undefined;
                if (!entry) return null;
                return (
                  <div
                    key={item.id}
                    className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-3 flex gap-3"
                  >
                    <div className="w-20 shrink-0">
                      <ProductArtwork
                        kind={entry.product.artwork}
                        accentHex={entry.variant.colorHex}
                        className="w-20 h-20"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/produk/${entry.product.slug}`}
                        onClick={() => setMiniCartOpen(false)}
                        className="text-sm font-semibold text-[#231F1D] hover:underline line-clamp-2"
                      >
                        {entry.product.name}
                      </Link>
                      <p className="text-xs text-[#5C544B] mt-0.5">
                        Varian: {entry.variant.name}
                      </p>
                      <p className="text-sm font-semibold text-[#231F1D] tabular-nums mt-1">
                        {formatRupiah(entry.variant.price)}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#7A7065] rounded-[6px]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, item.qty - 1)}
                            aria-label="Kurangi jumlah"
                            className="min-h-[44px] min-w-[44px] text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                          >
                            -
                          </button>
                          <span className="px-2 text-sm font-semibold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, item.qty + 1)}
                            aria-label="Tambah jumlah"
                            className="min-h-[44px] min-w-[44px] text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveCartForLater(item.id)}
                            className="min-h-[44px] px-2 text-xs font-medium text-[#5C544B] hover:text-[#231F1D] underline"
                          >
                            Simpan
                          </button>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, 0)}
                            aria-label={`Hapus ${entry.product.name}`}
                            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#9E2A2B] hover:bg-[#FDF2F2] rounded-[4px]"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              const bundle = state.bundles.find((b) => b.id === item.targetId);
              if (!bundle) return null;
              return (
                <div
                  key={item.id}
                  className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-3 flex gap-3"
                >
                  <div className="w-20 shrink-0">
                    <BundleArtwork className="w-20 h-20" label={bundle.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-[4px] bg-[#335443] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                        Bundle
                      </span>
                    </div>
                    <Link
                      href={`/bundle/${bundle.slug}`}
                      onClick={() => setMiniCartOpen(false)}
                      className="text-sm font-semibold text-[#231F1D] hover:underline line-clamp-2 mt-1"
                    >
                      {bundle.name}
                    </Link>
                    <p className="text-xs text-[#5C544B] mt-0.5">
                      Isi {bundle.items.length} jenis item
                    </p>
                    <p className="text-sm font-semibold text-[#231F1D] tabular-nums mt-1">
                      {formatRupiah(bundle.bundlePrice)}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#7A7065] rounded-[6px]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.qty - 1)}
                          aria-label="Kurangi jumlah bundle"
                          className="min-h-[44px] min-w-[44px] text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                        >
                          -
                        </button>
                        <span className="px-2 text-sm font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.qty + 1)}
                          aria-label="Tambah jumlah bundle"
                          className="min-h-[44px] min-w-[44px] text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 0)}
                        aria-label={`Hapus ${bundle.name}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#9E2A2B] hover:bg-[#FDF2F2] rounded-[4px]"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
            <div className="flex items-center justify-between text-base font-semibold text-[#231F1D]">
              <span>Subtotal sementara</span>
              <span className="tabular-nums">{formatRupiah(subtotal)}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                href="/keranjang"
                onClick={() => setMiniCartOpen(false)}
                className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
              >
                Lihat Keranjang
              </Link>
              <Link
                href="/checkout"
                onClick={() => setMiniCartOpen(false)}
                className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-4 text-sm font-semibold text-white hover:bg-[#8B2E20]"
              >
                Lanjut Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

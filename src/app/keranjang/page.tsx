"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { TrashIcon } from "@/components/Icons";
import { BundleArtwork, ProductArtwork } from "@/components/StationeryArt";
import { useStore } from "@/components/StoreProvider";
import {
  computeCartWeightGrams,
  formatRupiah,
  indexVariantsById,
  validateVoucher,
} from "@/lib/business-rules";

export default function CartPage() {
  const {
    state,
    hydrated,
    cart,
    updateCartQty,
    saveCartForLater,
  } = useStore();

  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucherCode, setAppliedVoucherCode] = useState("");
  const [voucherMessage, setVoucherMessage] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  const variantIndex = useMemo(
    () => indexVariantsById(state.products),
    [state.products]
  );

  const subtotal = useMemo(() => {
    let total = 0;
    for (const item of cart) {
      if (item.targetType === "product") {
        const entry = item.variantId ? variantIndex.get(item.variantId) : undefined;
        if (entry) total += entry.variant.price * item.qty;
      } else {
        const bundle = state.bundles.find((b) => b.id === item.targetId);
        if (bundle) total += bundle.bundlePrice * item.qty;
      }
    }
    return total;
  }, [cart, variantIndex, state.bundles]);

  const totalWeightGrams = useMemo(
    () => computeCartWeightGrams(cart, state.products, state.bundles),
    [cart, state.products, state.bundles]
  );

  const voucherEvaluation = useMemo(() => {
    if (!appliedVoucherCode) return { valid: false, discount: 0 };
    const voucher = state.vouchers.find(
      (v) => v.code.toUpperCase() === appliedVoucherCode.toUpperCase()
    );
    return validateVoucher(voucher, subtotal, new Date().toISOString());
  }, [appliedVoucherCode, state.vouchers, subtotal]);

  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setAppliedVoucherCode("");
      setVoucherMessage(null);
      return;
    }
    const voucher = state.vouchers.find((v) => v.code.toUpperCase() === code);
    const check = validateVoucher(voucher, subtotal, new Date().toISOString());
    if (check.valid) {
      setAppliedVoucherCode(code);
      setVoucherMessage({
        text: `Voucher ${code} aktif: potongan ${formatRupiah(check.discount)}.`,
        ok: true,
      });
    } else {
      setAppliedVoucherCode("");
      setVoucherMessage({
        text: check.error ?? "Kode voucher tidak dapat digunakan.",
        ok: false,
      });
    }
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
        Memuat keranjang belanja...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
        Keranjang Belanja
      </h1>

      {cart.length === 0 ? (
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Keranjang Anda masih kosong
          </h2>
          <p className="text-sm text-[#5C544B]">
            Temukan notebook, stiker, atau paket bundle berdasarkan tema yang
            Anda suka.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/tema"
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
            >
              Jelajahi Tema
            </Link>
            <Link
              href="/produk"
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#231F1D]"
            >
              Lihat Semua Produk
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-3">
            {cart.map((item) => {
              if (item.targetType === "product") {
                const entry = item.variantId
                  ? variantIndex.get(item.variantId)
                  : undefined;
                if (!entry) return null;
                return (
                  <article
                    key={item.id}
                    className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 flex flex-col sm:flex-row gap-4 justify-between"
                  >
                    <div className="flex gap-4">
                      <div className="w-24 shrink-0">
                        <ProductArtwork
                          kind={entry.product.artwork}
                          accentHex={entry.variant.colorHex}
                          className="w-24 h-24"
                        />
                      </div>
                      <div className="space-y-1">
                        <Link
                          href={`/produk/${entry.product.slug}`}
                          className="font-display text-lg font-semibold text-[#231F1D] hover:underline"
                        >
                          {entry.product.name}
                        </Link>
                        <p className="text-xs text-[#5C544B]">
                          Varian: {entry.variant.name} | Berat:{" "}
                          {entry.product.weightGrams * item.qty}g
                        </p>
                        <p className="text-sm font-bold text-[#231F1D] tabular-nums">
                          {formatRupiah(entry.variant.price)}
                        </p>
                        <button
                          type="button"
                          onClick={() => saveCartForLater(item.id)}
                          className="min-h-[44px] inline-flex items-center text-xs font-medium text-[#5C544B] hover:text-[#231F1D] underline"
                        >
                          Simpan untuk nanti (pindah ke wishlist)
                        </button>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                      <div className="inline-flex items-center rounded-[6px] border border-[#7A7065]">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.qty - 1)}
                          aria-label="Kurangi jumlah"
                          className="min-h-[44px] min-w-[44px] text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                        >
                          -
                        </button>
                        <span className="px-3 text-sm font-semibold tabular-nums">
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
                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-[#231F1D] tabular-nums">
                          {formatRupiah(entry.variant.price * item.qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 0)}
                          aria-label={`Hapus ${entry.product.name}`}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] text-[#9E2A2B] hover:bg-[#FDF2F2]"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              const bundle = state.bundles.find((b) => b.id === item.targetId);
              if (!bundle) return null;

              return (
                <article
                  key={item.id}
                  className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 flex flex-col sm:flex-row gap-4 justify-between"
                >
                  <div className="flex gap-4">
                    <div className="w-24 shrink-0">
                      <BundleArtwork className="w-24 h-24" label={bundle.name} />
                    </div>
                    <div className="space-y-1">
                      <span className="inline-block rounded-[4px] bg-[#335443] px-2 py-0.5 text-[11px] font-semibold text-white">
                        Bundle
                      </span>
                      <Link
                        href={`/bundle/${bundle.slug}`}
                        className="block font-display text-lg font-semibold text-[#231F1D] hover:underline"
                      >
                        {bundle.name}
                      </Link>
                      <ul className="text-xs text-[#5C544B] space-y-0.5">
                        {bundle.items.map((bi) => {
                          const entry = variantIndex.get(bi.variantId);
                          return (
                            <li key={bi.variantId}>
                              {bi.qty}x {entry?.product.name ?? "Item"} (
                              {entry?.variant.name ?? "-"})
                            </li>
                          );
                        })}
                      </ul>
                      <button
                        type="button"
                        onClick={() => saveCartForLater(item.id)}
                        className="min-h-[44px] inline-flex items-center text-xs font-medium text-[#5C544B] hover:text-[#231F1D] underline"
                      >
                        Simpan untuk nanti
                      </button>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <div className="inline-flex items-center rounded-[6px] border border-[#7A7065]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.qty - 1)}
                        aria-label="Kurangi jumlah bundle"
                        className="min-h-[44px] min-w-[44px] text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                      >
                        -
                      </button>
                      <span className="px-3 text-sm font-semibold tabular-nums">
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
                    <div className="flex items-center gap-3">
                      <span className="text-base font-bold text-[#231F1D] tabular-nums">
                        {formatRupiah(bundle.bundlePrice * item.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 0)}
                        aria-label={`Hapus ${bundle.name}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] text-[#9E2A2B] hover:bg-[#FDF2F2]"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="lg:col-span-4 rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] p-5 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              Ringkasan Belanja
            </h2>

            <form onSubmit={handleApplyVoucher} className="space-y-2">
              <label
                htmlFor="cart-voucher"
                className="block text-xs font-semibold text-[#231F1D]"
              >
                Kode Voucher (contoh: PAPERIE10 atau HEMAT20K)
              </label>
              <div className="flex gap-2">
                <input
                  id="cart-voucher"
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Masukkan kode"
                  className="flex-1 min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D] uppercase"
                />
                <button
                  type="submit"
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D] hover:bg-[#FAF7F2]"
                >
                  Pakai
                </button>
              </div>
              {voucherMessage && (
                <p
                  className={`text-xs font-medium ${
                    voucherMessage.ok ? "text-[#335443]" : "text-[#9E2A2B]"
                  }`}
                >
                  {voucherMessage.text}
                </p>
              )}
            </form>

            <dl className="space-y-2 border-t border-[#DDD5C7] pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#5C544B]">Berat estimasi</dt>
                <dd className="font-medium text-[#231F1D] tabular-nums">
                  {totalWeightGrams} g
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#5C544B]">Subtotal produk</dt>
                <dd className="font-semibold text-[#231F1D] tabular-nums">
                  {formatRupiah(subtotal)}
                </dd>
              </div>
              {voucherEvaluation.discount > 0 && (
                <div className="flex justify-between text-[#335443]">
                  <dt>Potongan voucher</dt>
                  <dd className="font-semibold tabular-nums">
                    -{formatRupiah(voucherEvaluation.discount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between border-t border-[#DDD5C7] pt-2 text-base font-bold text-[#231F1D]">
                <dt>Estimasi total (sebelum ongkir)</dt>
                <dd className="tabular-nums">
                  {formatRupiah(Math.max(0, subtotal - voucherEvaluation.discount))}
                </dd>
              </div>
            </dl>

            <Link
              href={
                appliedVoucherCode
                  ? `/checkout?voucher=${encodeURIComponent(appliedVoucherCode)}`
                  : "/checkout"
              }
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
            >
              Lanjut ke Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

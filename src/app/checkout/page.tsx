"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import { AlertIcon } from "@/components/Icons";
import { useStore } from "@/components/StoreProvider";
import {
  calculateShippingOptions,
  computeCartWeightGrams,
  formatRupiah,
  indexVariantsById,
  validateVoucher,
} from "@/lib/business-rules";
import type { Order, PaymentMethod } from "@/lib/types";

const PROVINCE_OPTIONS = [
  "DKI Jakarta",
  "Jawa Barat",
  "Banten",
  "Jawa Tengah",
  "DI Yogyakarta",
  "Jawa Timur",
  "Bali",
  "Sumatera Utara",
  "Kalimantan Timur",
  "Sulawesi Selatan",
];

function CheckoutContent() {
  const searchParams = useSearchParams();
  const {
    state,
    hydrated,
    currentUser,
    cart,
    checkoutOrder,
    simulatePaymentWebhook,
    logout,
  } = useStore();

  const userAddresses = useMemo(
    () =>
      currentUser
        ? state.addresses.filter((a) => a.userId === currentUser.id)
        : [],
    [state.addresses, currentUser]
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [recipient, setRecipient] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("DKI Jakarta");
  const [city, setCity] = useState("Jakarta Selatan");
  const [district, setDistrict] = useState("Tebet");
  const [postalCode, setPostalCode] = useState("12810");
  const [fullAddress, setFullAddress] = useState("");

  const [voucherCode, setVoucherCode] = useState(
    searchParams.get("voucher") ?? ""
  );
  const [appliedVoucher, setAppliedVoucher] = useState(
    searchParams.get("voucher") ?? ""
  );
  const [voucherFeedback, setVoucherFeedback] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("qris");
  const [note, setNote] = useState("");
  const [giftCardMessage, setGiftCardMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (userAddresses.length > 0 && selectedAddressId === "new") {
      const def =
        userAddresses.find((a) => a.isDefault) ?? userAddresses[0];
      setSelectedAddressId(def.id);
      setRecipient(def.recipient);
      setPhone(def.phone);
      setProvince(def.province);
      setCity(def.city);
      setDistrict(def.district);
      setPostalCode(def.postalCode);
      setFullAddress(def.fullAddress);
    }
  }, [userAddresses, selectedAddressId]);

  const handleChooseAddress = (id: string) => {
    setSelectedAddressId(id);
    if (id === "new") {
      setRecipient(currentUser?.name.replace(/\s*\(.*?\)\s*/g, "") ?? "");
      setPhone(currentUser?.phone ?? "");
      setFullAddress("");
      return;
    }
    const found = userAddresses.find((a) => a.id === id);
    if (found) {
      setRecipient(found.recipient);
      setPhone(found.phone);
      setProvince(found.province);
      setCity(found.city);
      setDistrict(found.district);
      setPostalCode(found.postalCode);
      setFullAddress(found.fullAddress);
    }
  };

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

  const totalWeightGrams = useMemo(
    () => computeCartWeightGrams(cart, state.products, state.bundles),
    [cart, state.products, state.bundles]
  );

  const shippingOptions = useMemo(
    () => calculateShippingOptions(province, totalWeightGrams),
    [province, totalWeightGrams]
  );

  const [selectedShippingId, setSelectedShippingId] = useState("jne-reg");
  const activeShipping =
    shippingOptions.find((s) => s.id === selectedShippingId) ??
    shippingOptions[0];

  const voucherCheck = useMemo(() => {
    if (!appliedVoucher) return { valid: false, discount: 0 };
    const v = state.vouchers.find(
      (item) => item.code.toUpperCase() === appliedVoucher.toUpperCase()
    );
    return validateVoucher(v, subtotal, new Date().toISOString());
  }, [appliedVoucher, state.vouchers, subtotal]);

  const discount = voucherCheck.valid ? voucherCheck.discount : 0;
  const grandTotal = Math.max(0, subtotal - discount + activeShipping.cost);

  const liveOrder = createdOrder
    ? state.orders.find((o) => o.id === createdOrder.id) ?? createdOrder
    : null;

  const handleApplyVoucher = () => {
    const code = voucherCode.trim().toUpperCase();
    if (!code) {
      setAppliedVoucher("");
      setVoucherFeedback(null);
      return;
    }
    const v = state.vouchers.find((item) => item.code.toUpperCase() === code);
    const res = validateVoucher(v, subtotal, new Date().toISOString());
    if (res.valid) {
      setAppliedVoucher(code);
      setVoucherFeedback(`Voucher ${code} diterapkan (-${formatRupiah(res.discount)}).`);
    } else {
      setAppliedVoucher("");
      setVoucherFeedback(res.error ?? "Voucher tidak valid.");
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!currentUser) {
      if (!guestEmail.includes("@") || !guestPhone.trim()) {
        setFormError(
          "Pada mode checkout tamu, email dan nomor telepon aktif wajib diisi."
        );
        return;
      }
    }
    if (!recipient.trim() || !phone.trim() || !fullAddress.trim()) {
      setFormError("Lengkapi nama penerima, nomor telepon, dan alamat lengkap.");
      return;
    }

    const res = checkoutOrder({
      address: {
        recipient: recipient.trim(),
        phone: phone.trim(),
        province,
        city: city.trim(),
        district: district.trim(),
        postalCode: postalCode.trim(),
        fullAddress: fullAddress.trim(),
      },
      guestEmail: currentUser ? undefined : guestEmail.trim(),
      guestPhone: currentUser ? undefined : guestPhone.trim(),
      shippingOption: activeShipping,
      paymentMethod,
      voucherCode: appliedVoucher || undefined,
      note,
      giftCardMessage,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }
    setCreatedOrder(res.order);
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
        Memuat halaman checkout...
      </div>
    );
  }

  if (liveOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 space-y-5">
          <div className="space-y-1 border-b border-[#DDD5C7] pb-4">
            <p className="text-xs font-semibold text-[#335443]">
              Konfirmasi Pesanan Dibuat
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#231F1D]">
              Nomor Pesanan:{" "}
              <span className="font-mono-code">{liveOrder.orderNumber}</span>
            </h1>
            <p className="text-sm text-[#5C544B]">
              Status saat ini:{" "}
              <strong className="text-[#231F1D] uppercase">
                {liveOrder.status.replace("_", " ")}
              </strong>{" "}
              | Total: {formatRupiah(liveOrder.total)}
            </p>
          </div>

          {liveOrder.status === "menunggu_pembayaran" && (
            <div className="rounded-[4px] border border-[#8A5800] bg-[#FAF7F2] p-4 space-y-3">
              <p className="text-sm font-semibold text-[#231F1D]">
                Menunggu Pembayaran (Batas waktu 24 jam)
              </p>
              <p className="text-xs text-[#5C544B]">
                Referensi Payment Gateway:{" "}
                <span className="font-mono-code text-[#231F1D]">
                  {liveOrder.payment.gatewayRef}
                </span>{" "}
                | Batas bayar:{" "}
                {liveOrder.payment.expiredAt.slice(0, 16).replace("T", " ")} UTC
              </p>
              <p className="text-xs text-[#5C544B]">
                Stok komponen telah dicadangkan (reserved). Gunakan tombol
                simulator webhook di bawah untuk menguji status pembayaran:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => simulatePaymentWebhook(liveOrder.id, "paid")}
                  className="min-h-[44px] rounded-[6px] bg-[#335443] px-4 text-xs font-semibold text-white hover:opacity-95"
                >
                  Simulasikan Bayar Berhasil (Webhook)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    simulatePaymentWebhook(liveOrder.id, "expired")
                  }
                  className="min-h-[44px] rounded-[6px] border border-[#9E2A2B] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#9E2A2B] hover:bg-[#FDF2F2]"
                >
                  Simulasikan Kedaluwarsa
                </button>
              </div>
            </div>
          )}

          {liveOrder.status === "dibayar" && (
            <div className="rounded-[4px] border border-[#335443] bg-[#EFF4EE] p-4 text-sm text-[#264436]">
              Pembayaran berhasil diterima. Stok komponen produk dan bundle
              telah dikurangi secara atomik.
            </div>
          )}

          {liveOrder.status === "dibatalkan" && (
            <div className="rounded-[4px] border border-[#9E2A2B] bg-[#FDF2F2] p-4 text-sm text-[#9E2A2B]">
              Pesanan dibatalkan atau kedaluwarsa dan reservasi stok telah
              dikembalikan.
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/pesanan?nomor=${encodeURIComponent(liveOrder.orderNumber)}`}
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
            >
              Lacak di Halaman Pesanan
            </Link>
            <Link
              href="/produk"
              className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#231F1D]"
            >
              Lanjut Belanja
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
          Belum ada barang untuk di-checkout
        </h1>
        <p className="text-sm text-[#5C544B]">
          Tambahkan produk atau bundle ke keranjang terlebih dahulu.
        </p>
        <Link
          href="/produk"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
        >
          Lihat Katalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
            Checkout Pesanan
          </h1>
          <p className="text-sm text-[#5C544B] mt-1">
            {currentUser
              ? `Masuk sebagai ${currentUser.name}`
              : "Mode Guest Checkout aktif (tanpa wajib daftar akun)"}
          </p>
        </div>

        {currentUser ? (
          <button
            type="button"
            onClick={logout}
            className="min-h-[44px] self-start rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
          >
            Beralih ke Checkout Tamu
          </button>
        ) : (
          <Link
            href="/akun"
            className="min-h-[44px] self-start inline-flex items-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
          >
            Masuk dengan Akun
          </Link>
        )}
      </div>

      <form
        onSubmit={handleSubmitOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 space-y-6">
          {!currentUser && (
            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                1. Kontak Checkout Tamu (FR-CHK-07)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="guest-email"
                    className="block text-xs font-semibold text-[#231F1D] mb-1"
                  >
                    Email Aktif *
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="email@contoh.com"
                    className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="guest-phone"
                    className="block text-xs font-semibold text-[#231F1D] mb-1"
                  >
                    Nomor Telepon / WhatsApp *
                  </label>
                  <input
                    id="guest-phone"
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                  />
                </div>
              </div>
            </section>
          )}

          <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              {currentUser ? "1." : "2."} Alamat Pengiriman
            </h2>

            {userAddresses.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {userAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleChooseAddress(addr.id)}
                    className={`min-h-[44px] rounded-[6px] border px-3 text-xs font-semibold ${
                      selectedAddressId === addr.id
                        ? "border-[#A93B2A] bg-[#F2ECE1] text-[#231F1D]"
                        : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
                    }`}
                  >
                    {addr.label} ({addr.city})
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleChooseAddress("new")}
                  className={`min-h-[44px] rounded-[6px] border px-3 text-xs font-semibold ${
                    selectedAddressId === "new"
                      ? "border-[#A93B2A] bg-[#F2ECE1] text-[#231F1D]"
                      : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
                  }`}
                >
                  + Alamat Baru
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="chk-recipient"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Nama Penerima *
                </label>
                <input
                  id="chk-recipient"
                  type="text"
                  required
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Nama penerima"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-phone"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Telepon Penerima *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-province"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Provinsi *
                </label>
                <select
                  id="chk-province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                >
                  {PROVINCE_OPTIONS.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="chk-city"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Kota / Kabupaten *
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-district"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Kecamatan *
                </label>
                <input
                  id="chk-district"
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-postal"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Kode Pos *
                </label>
                <input
                  id="chk-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="chk-full-address"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Alamat Lengkap (Jalan, Nomor, Patokan) *
                </label>
                <textarea
                  id="chk-full-address"
                  rows={2}
                  required
                  value={fullAddress}
                  onChange={(e) => setFullAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, RT/RW"
                  className="w-full rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] p-3 text-sm text-[#231F1D]"
                />
              </div>
            </div>
          </section>

          <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              {currentUser ? "2." : "3."} Layanan Pengiriman ({totalWeightGrams} g)
            </h2>
            <div className="space-y-2">
              {shippingOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`min-h-[44px] flex items-center justify-between gap-3 rounded-[6px] border p-3 cursor-pointer ${
                    activeShipping.id === opt.id
                      ? "border-[#A93B2A] bg-[#FAF7F2]"
                      : "border-[#7A7065] bg-[#FFFFFF]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shippingOption"
                      checked={activeShipping.id === opt.id}
                      onChange={() => setSelectedShippingId(opt.id)}
                      className="w-4 h-4 accent-[#A93B2A]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#231F1D]">
                        {opt.courier} {opt.service}
                      </p>
                      <p className="text-xs text-[#5C544B]">
                        Estimasi tiba: {opt.estimatedDays}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#231F1D] tabular-nums">
                    {formatRupiah(opt.cost)}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              {currentUser ? "3." : "4."} Metode Pembayaran &amp; Catatan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  { id: "qris", label: "QRIS (Semua E-Wallet & Bank)" },
                  { id: "va_bca", label: "Virtual Account BCA" },
                  { id: "va_mandiri", label: "Virtual Account Mandiri" },
                  { id: "ewallet_gopay", label: "GoPay" },
                  { id: "card", label: "Kartu Kredit / Debit" },
                ] as const
              ).map((pm) => (
                <label
                  key={pm.id}
                  className={`min-h-[44px] flex items-center gap-2.5 rounded-[6px] border px-3 text-sm cursor-pointer ${
                    paymentMethod === pm.id
                      ? "border-[#A93B2A] bg-[#FAF7F2] font-semibold"
                      : "border-[#7A7065] bg-[#FFFFFF]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === pm.id}
                    onChange={() => setPaymentMethod(pm.id)}
                    className="w-4 h-4 accent-[#A93B2A]"
                  />
                  <span>{pm.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label
                  htmlFor="chk-note"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Catatan Pesanan (opsional)
                </label>
                <input
                  id="chk-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Bungkus bubble wrap tambahan"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
              <div>
                <label
                  htmlFor="chk-gift"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Pesan Kartu Ucapan Hadiah (opsional)
                </label>
                <input
                  id="chk-gift"
                  type="text"
                  value={giftCardMessage}
                  onChange={(e) => setGiftCardMessage(e.target.value)}
                  placeholder="Tulis ucapan untuk penerima hadiah"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] p-5 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Konfirmasi &amp; Ringkasan
          </h2>

          <ul className="divide-y divide-[#DDD5C7] text-sm">
            {cart.map((item) => {
              if (item.targetType === "product") {
                const entry = item.variantId
                  ? variantIndex.get(item.variantId)
                  : undefined;
                if (!entry) return null;
                return (
                  <li
                    key={item.id}
                    className="py-2 flex justify-between gap-2"
                  >
                    <div>
                      <p className="font-medium text-[#231F1D]">
                        {item.qty}x {entry.product.name}
                      </p>
                      <p className="text-xs text-[#5C544B]">
                        {entry.variant.name}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums">
                      {formatRupiah(entry.variant.price * item.qty)}
                    </span>
                  </li>
                );
              }
              const bundle = state.bundles.find((b) => b.id === item.targetId);
              if (!bundle) return null;
              return (
                <li key={item.id} className="py-2 flex justify-between gap-2">
                  <div>
                    <p className="font-medium text-[#231F1D]">
                      {item.qty}x {bundle.name} (Bundle)
                    </p>
                    <p className="text-xs text-[#5C544B]">
                      {bundle.items.length} jenis item di dalam paket
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    {formatRupiah(bundle.bundlePrice * item.qty)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="space-y-2 border-t border-[#DDD5C7] pt-3">
            <label
              htmlFor="chk-voucher"
              className="block text-xs font-semibold text-[#231F1D]"
            >
              Kode Voucher
            </label>
            <div className="flex gap-2">
              <input
                id="chk-voucher"
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                placeholder="PAPERIE10"
                className="flex-1 min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm uppercase"
              />
              <button
                type="button"
                onClick={handleApplyVoucher}
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D]"
              >
                Validasi
              </button>
            </div>
            {voucherFeedback && (
              <p
                className={`text-xs font-medium ${
                  voucherCheck.valid ? "text-[#335443]" : "text-[#9E2A2B]"
                }`}
              >
                {voucherFeedback}
              </p>
            )}
          </div>

          <dl className="space-y-2 border-t border-[#DDD5C7] pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5C544B]">Subtotal</dt>
              <dd className="tabular-nums font-medium">
                {formatRupiah(subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5C544B]">
                Ongkir ({activeShipping.courier})
              </dt>
              <dd className="tabular-nums font-medium">
                {formatRupiah(activeShipping.cost)}
              </dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#335443]">
                <dt>Diskon voucher</dt>
                <dd className="tabular-nums font-semibold">
                  -{formatRupiah(discount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between border-t border-[#DDD5C7] pt-2 text-lg font-bold text-[#231F1D]">
              <dt>Total Bayar</dt>
              <dd className="tabular-nums">{formatRupiah(grandTotal)}</dd>
            </div>
          </dl>

          {formError && (
            <div
              role="alert"
              className="rounded-[4px] border border-[#9E2A2B] bg-[#FDF2F2] p-3 flex items-start gap-2 text-xs text-[#9E2A2B]"
            >
              <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
          >
            Buat Pesanan &amp; Reservasi Stok
          </button>
        </aside>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
          Memuat halaman checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

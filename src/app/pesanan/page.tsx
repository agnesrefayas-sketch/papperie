"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useMemo, useState } from "react";
import { AlertIcon, PackageIcon, StarIcon } from "@/components/Icons";
import { useStore } from "@/components/StoreProvider";
import { canEditReview, canUserReviewOrderItem, formatRupiah } from "@/lib/business-rules";
import type { OrderStatus } from "@/lib/types";

const STATUS_LABELS: Record<OrderStatus, string> = {
  menunggu_pembayaran: "Menunggu Pembayaran",
  dibayar: "Dibayar",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
  retur: "Pengajuan Retur",
};

function OrdersContent() {
  const searchParams = useSearchParams();
  const {
    state,
    hydrated,
    currentUser,
    simulatePaymentWebhook,
    cancelOrder,
    markOrderCompleted,
    submitReturnRequest,
    reorderFromOrder,
    submitReview,
    editOrDeleteReview,
  } = useStore();

  const [lookupOrderNumber, setLookupOrderNumber] = useState(
    searchParams.get("nomor") ?? ""
  );
  const [reviewTarget, setReviewTarget] = useState<{
    orderId: string;
    orderItemId: string;
    itemName: string;
  } | null>(null);
  const [reviewRating, setReviewRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewPhotoNote, setReviewPhotoNote] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  const [returnTargetOrderId, setReturnTargetOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [returnError, setReturnError] = useState<string | null>(null);

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [editText, setEditText] = useState("");

  const visibleOrders = useMemo(() => {
    const numQuery = lookupOrderNumber.trim().toLowerCase();
    if (numQuery) {
      return state.orders.filter((o) =>
        o.orderNumber.toLowerCase().includes(numQuery)
      );
    }
    if (currentUser) {
      return state.orders.filter((o) => o.userId === currentUser.id);
    }
    return [];
  }, [state.orders, currentUser, lookupOrderNumber]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setReviewError(null);
    const media = reviewPhotoNote.trim()
      ? reviewPhotoNote
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 3)
      : [];
    const res = submitReview({
      orderId: reviewTarget.orderId,
      orderItemId: reviewTarget.orderItemId,
      rating: reviewRating,
      text: reviewText,
      mediaUrls: media,
    });
    if (!res.ok) {
      setReviewError(res.error ?? "Gagal mengirim ulasan.");
      return;
    }
    setReviewTarget(null);
    setReviewText("");
    setReviewPhotoNote("");
    setReviewRating(5);
  };

  const handleReturnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTargetOrderId) return;
    setReturnError(null);
    const res = submitReturnRequest(
      returnTargetOrderId,
      returnReason,
      ["bukti-foto-retur"]
    );
    if (!res.ok) {
      setReturnError(res.error ?? "Gagal mengirim retur.");
      return;
    }
    setReturnTargetOrderId(null);
    setReturnReason("");
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
        Memuat daftar pesanan...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
            Pesanan &amp; Pelacakan Paket
          </h1>
          <p className="text-sm text-[#5C544B] mt-1">
            Pantau status pembayaran, lacak resi pengiriman, beli ulang, ajukan
            retur, dan tulis ulasan setelah pesanan selesai.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="order-lookup" className="sr-only">
            Cari nomor pesanan
          </label>
          <input
            id="order-lookup"
            type="search"
            value={lookupOrderNumber}
            onChange={(e) => setLookupOrderNumber(e.target.value)}
            placeholder="Cari nomor PPR-..."
            className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
          />
        </div>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center space-y-4">
          <PackageIcon className="w-8 h-8 mx-auto text-[#5C544B]" />
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            {currentUser
              ? "Belum ada pesanan yang cocok"
              : "Masukkan nomor pesanan tamu atau masuk ke akun"}
          </h2>
          <p className="text-sm text-[#5C544B] max-w-md mx-auto">
            {currentUser
              ? "Mulai belanja dari halaman tema atau bundle untuk melihat riwayat transaksi di sini."
              : "Jika Anda checkout sebagai tamu, ketik nomor pesanan (contoh: PPR-...) di kolom pencarian di atas."}
          </p>
          <Link
            href="/akun"
            className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white"
          >
            Masuk / Ganti Akun
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDD5C7] pb-4">
                <div>
                  <p className="text-xs text-[#5C544B]">
                    Tanggal: {order.createdAt.slice(0, 10)}
                    {order.guestEmail ? ` | Tamu: ${order.guestEmail}` : ""}
                  </p>
                  <h2 className="font-mono-code text-lg font-semibold text-[#231F1D] mt-0.5">
                    {order.orderNumber}
                  </h2>
                </div>
                <span
                  className={`rounded-[4px] px-3 py-1 text-xs font-semibold ${
                    order.status === "selesai"
                      ? "bg-[#335443] text-white"
                      : order.status === "dibatalkan" || order.status === "retur"
                      ? "bg-[#FDF2F2] text-[#9E2A2B] border border-[#9E2A2B]/40"
                      : "bg-[#F2ECE1] text-[#231F1D] border border-[#7A7065]"
                  }`}
                >
                  {STATUS_LABELS[order.status]}
                </span>
              </div>

              <div className="space-y-3">
                {order.items.map((item) => {
                  const existingReview = state.reviews.find(
                    (r) =>
                      r.orderItemId === item.id &&
                      r.userId === (currentUser?.id ?? "")
                  );
                  const canReview =
                    currentUser &&
                    canUserReviewOrderItem(
                      order,
                      item.id,
                      currentUser.id,
                      state.reviews
                    ).allowed;
                  const canEditOwn =
                    existingReview &&
                    currentUser &&
                    canEditReview(
                      existingReview,
                      currentUser.id,
                      new Date().toISOString()
                    );

                  return (
                    <div
                      key={item.id}
                      className="rounded-[4px] border border-[#DDD5C7] bg-[#FAF7F2] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#231F1D]">
                            {item.qty}x {item.nameSnapshot}
                          </p>
                          {item.variantNameSnapshot && (
                            <p className="text-xs text-[#5C544B]">
                              Varian: {item.variantNameSnapshot}
                            </p>
                          )}
                          {item.bundleContentsSnapshot && (
                            <ul className="mt-1 text-xs text-[#5C544B] space-y-0.5">
                              {item.bundleContentsSnapshot.map((bc, idx) => (
                                <li key={idx}>
                                  Isi: {bc.qty}x {bc.productName} (
                                  {bc.variantName})
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                        <span className="text-sm font-bold text-[#231F1D] tabular-nums">
                          {formatRupiah(item.priceSnapshot * item.qty)}
                        </span>
                      </div>

                      {canReview && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewTarget({
                              orderId: order.id,
                              orderItemId: item.id,
                              itemName: item.nameSnapshot,
                            });
                            setReviewError(null);
                          }}
                          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-[6px] bg-[#335443] px-3.5 text-xs font-semibold text-white hover:opacity-95"
                        >
                          <StarIcon className="w-3.5 h-3.5" />
                          <span>Tulis Ulasan Terverifikasi</span>
                        </button>
                      )}

                      {existingReview && (
                        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-3 text-xs space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[#231F1D]">
                              Ulasan Anda ({existingReview.rating}/5) &middot;{" "}
                              Status:{" "}
                              {existingReview.status === "approved"
                                ? "Disetujui"
                                : existingReview.status === "pending"
                                ? "Menunggu Moderasi"
                                : "Disembunyikan"}
                            </span>
                            {canEditOwn && (
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingReviewId(existingReview.id);
                                    setEditRating(existingReview.rating);
                                    setEditText(existingReview.text);
                                  }}
                                  className="min-h-[44px] inline-flex items-center px-2 underline text-[#A93B2A] font-semibold"
                                >
                                  Ubah (7 hari)
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    editOrDeleteReview(existingReview.id, {
                                      type: "delete",
                                    })
                                  }
                                  className="min-h-[44px] inline-flex items-center px-2 underline text-[#9E2A2B] font-semibold"
                                >
                                  Hapus
                                </button>
                              </div>
                            )}
                          </div>
                          {existingReview.text && (
                            <p className="text-[#5C544B]">
                              {existingReview.text}
                            </p>
                          )}

                          {editingReviewId === existingReview.id && (
                            <div className="pt-2 space-y-2 border-t border-[#DDD5C7]">
                              <div className="flex items-center gap-2">
                                <label className="font-semibold">Bintang:</label>
                                <select
                                  value={editRating}
                                  onChange={(e) =>
                                    setEditRating(
                                      Number(e.target.value) as 1 | 2 | 3 | 4 | 5
                                    )
                                  }
                                  className="min-h-[44px] rounded-[4px] border border-[#7A7065] px-2.5"
                                >
                                  {[5, 4, 3, 2, 1].map((n) => (
                                    <option key={n} value={n}>
                                      {n} Bintang
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <textarea
                                rows={2}
                                value={editText}
                                onChange={(e) => setEditText(e.target.value)}
                                className="w-full rounded-[4px] border border-[#7A7065] p-2 text-xs"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const r = editOrDeleteReview(
                                      existingReview.id,
                                      {
                                        type: "edit",
                                        rating: editRating,
                                        text: editText,
                                      }
                                    );
                                    if (r.ok) setEditingReviewId(null);
                                  }}
                                  className="min-h-[44px] rounded-[4px] bg-[#231F1D] px-3.5 text-white font-semibold"
                                >
                                  Simpan Perubahan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReviewId(null)}
                                  className="min-h-[44px] rounded-[4px] border border-[#7A7065] px-3.5"
                                >
                                  Batal
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#5C544B] pt-2 border-t border-[#DDD5C7]">
                <div className="space-y-1">
                  <p className="font-semibold text-[#231F1D]">
                    Pengiriman &amp; Alamat
                  </p>
                  <p>
                    {order.shippingAddress.recipient} (
                    {order.shippingAddress.phone})
                  </p>
                  <p>
                    {order.shippingAddress.fullAddress},{" "}
                    {order.shippingAddress.district},{" "}
                    {order.shippingAddress.city},{" "}
                    {order.shippingAddress.province}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p className="text-[#231F1D]">
                    Kurir: {order.shipment.courier} {order.shipment.service}
                    {order.shipment.trackingNumber
                      ? ` | Resi: ${order.shipment.trackingNumber}`
                      : " | Resi belum diterbitkan"}
                  </p>
                </div>

                <div className="space-y-1 md:text-right">
                  <p>Subtotal: {formatRupiah(order.subtotal)}</p>
                  <p>Ongkir: {formatRupiah(order.shippingCost)}</p>
                  {order.discount > 0 && (
                    <p className="text-[#335443]">
                      Diskon ({order.voucherCode}): -
                      {formatRupiah(order.discount)}
                    </p>
                  )}
                  <p className="text-base font-bold text-[#231F1D] tabular-nums">
                    Total: {formatRupiah(order.total)}
                  </p>
                </div>
              </div>

              {order.returnRequest && (
                <div className="rounded-[4px] border border-[#9E2A2B] bg-[#FDF2F2] p-3 text-xs text-[#9E2A2B]">
                  Pengajuan Retur ({order.returnRequest.status}):{" "}
                  {order.returnRequest.reason}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                {order.status === "menunggu_pembayaran" && (
                  <>
                    <button
                      type="button"
                      onClick={() => simulatePaymentWebhook(order.id, "paid")}
                      className="min-h-[44px] rounded-[6px] bg-[#335443] px-4 text-xs font-semibold text-white"
                    >
                      Simulasikan Bayar Sekarang
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelOrder(order.id)}
                      className="min-h-[44px] rounded-[6px] border border-[#9E2A2B] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#9E2A2B]"
                    >
                      Batalkan Pesanan
                    </button>
                  </>
                )}

                {order.status === "dibayar" && (
                  <button
                    type="button"
                    onClick={() => cancelOrder(order.id)}
                    className="min-h-[44px] rounded-[6px] border border-[#9E2A2B] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#9E2A2B]"
                  >
                    Batalkan &amp; Kembalikan Stok
                  </button>
                )}

                {order.status === "dikirim" && (
                  <button
                    type="button"
                    onClick={() => markOrderCompleted(order.id)}
                    className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-4 text-xs font-semibold text-white hover:bg-[#8B2E20]"
                  >
                    Pesanan Diterima
                  </button>
                )}

                {order.status === "selesai" && !order.returnRequest && (
                  <button
                    type="button"
                    onClick={() => {
                      setReturnTargetOrderId(order.id);
                      setReturnError(null);
                    }}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D]"
                  >
                    Ajukan Retur / Komplain
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => reorderFromOrder(order)}
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                >
                  Beli Lagi
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F1D]/50 p-4"
          onClick={() => setReviewTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-review-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] p-6 space-y-4 shadow-xl"
          >
            <h2
              id="modal-review-title"
              className="font-display text-2xl font-semibold text-[#231F1D]"
            >
              Tulis Ulasan Produk
            </h2>
            <p className="text-sm text-[#5C544B]">{reviewTarget.itemName}</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#231F1D] mb-1">
                  Rating Bintang (1-5) *
                </label>
                <div className="flex gap-2">
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewRating(n)}
                      className={`min-h-[44px] min-w-[44px] rounded-[6px] border text-sm font-semibold ${
                        reviewRating === n
                          ? "border-[#8A5800] bg-[#8A5800] text-white"
                          : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
                      }`}
                    >
                      {n} ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="rev-text"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Ulasan Anda (opsional, minimal 10 karakter jika diisi)
                </label>
                <textarea
                  id="rev-text"
                  rows={3}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Ceritakan kualitas kertas, daya rekat stiker, atau kerapian kemasan..."
                  className="w-full rounded-[6px] border border-[#7A7065] p-3 text-sm text-[#231F1D]"
                />
              </div>

              <div>
                <label
                  htmlFor="rev-photos"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Lampiran Foto (opsional, maks. 3 label dipisah koma)
                </label>
                <input
                  id="rev-photos"
                  type="text"
                  value={reviewPhotoNote}
                  onChange={(e) => setReviewPhotoNote(e.target.value)}
                  placeholder="contoh: foto-kertas-depan, foto-uji-tinta"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm text-[#231F1D]"
                />
              </div>

              {reviewError && (
                <div className="rounded-[4px] border border-[#9E2A2B] bg-[#FDF2F2] p-3 flex items-center gap-2 text-xs text-[#9E2A2B]">
                  <AlertIcon className="w-4 h-4 shrink-0" />
                  <span>{reviewError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-4 text-sm font-semibold text-[#231F1D]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
                >
                  Kirim untuk Moderasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {returnTargetOrderId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F1D]/50 p-4"
          onClick={() => setReturnTargetOrderId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-return-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] p-6 space-y-4 shadow-xl"
          >
            <h2
              id="modal-return-title"
              className="font-display text-2xl font-semibold text-[#231F1D]"
            >
              Ajukan Retur Barang
            </h2>
            <form onSubmit={handleReturnSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="return-reason"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Jelaskan kerusakan atau ketidaksesuaian *
                </label>
                <textarea
                  id="return-reason"
                  rows={3}
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full rounded-[6px] border border-[#7A7065] p-3 text-sm"
                />
              </div>
              {returnError && (
                <p className="text-xs text-[#9E2A2B]">{returnError}</p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReturnTargetOrderId(null)}
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-4 text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-[6px] bg-[#9E2A2B] px-4 text-sm font-semibold text-white"
                >
                  Kirim Pengajuan Retur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
          Memuat pesanan...
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}

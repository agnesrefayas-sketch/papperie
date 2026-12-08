"use client";

import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import { formatRupiah } from "@/lib/business-rules";
import type { OrderStatus } from "@/lib/types";

export function AdminOperationsPanel({
  activeTab,
}: {
  activeTab: "pesanan" | "review" | "promo";
}) {
  const {
    state,
    updateOrderByAdmin,
    moderateReview,
    adminUpsertVoucher,
    adminUpsertBanner,
  } = useStore();

  const [orderFilter, setOrderFilter] = useState<string>("all");
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>(
    {}
  );

  const [reviewFilter, setReviewFilter] = useState<
    "all" | "pending" | "approved" | "hidden" | "reported"
  >("all");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [voucherCode, setVoucherCode] = useState("");
  const [voucherValue, setVoucherValue] = useState("15");
  const [voucherMin, setVoucherMin] = useState("100000");

  const activeBanner = state.banners[0];
  const [bannerTitle, setBannerTitle] = useState(activeBanner?.title ?? "");

  if (activeTab === "pesanan") {
    const filteredOrders =
      orderFilter === "all"
        ? state.orders
        : state.orders.filter((o) => o.status === orderFilter);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="adm-ord-filter" className="text-sm text-[#5C544B]">
              Filter status:
            </label>
            <select
              id="adm-ord-filter"
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
            >
              <option value="all">Semua Pesanan ({state.orders.length})</option>
              <option value="menunggu_pembayaran">Menunggu Pembayaran</option>
              <option value="dibayar">Dibayar</option>
              <option value="diproses">Diproses</option>
              <option value="dikirim">Dikirim</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Dibatalkan</option>
              <option value="retur">Retur</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D]"
          >
            Cetak Ringkasan / Invoice
          </button>
        </div>

        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono-code font-semibold text-[#231F1D]">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-[#5C544B]">
                    Penerima: {order.shippingAddress.recipient} (
                    {order.shippingAddress.city}) &middot; Total:{" "}
                    <strong className="tabular-nums text-[#231F1D]">
                      {formatRupiah(order.total)}
                    </strong>
                  </p>
                </div>
                <span className="rounded-[4px] bg-[#F2ECE1] px-2.5 py-1 text-xs font-semibold">
                  {order.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <select
                  aria-label={`Ubah status ${order.orderNumber}`}
                  value={order.status}
                  onChange={(e) =>
                    updateOrderByAdmin(
                      order.id,
                      e.target.value as OrderStatus,
                      trackingInputs[order.id] ?? order.shipment.trackingNumber
                    )
                  }
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-xs font-semibold"
                >
                  <option value="menunggu_pembayaran">menunggu_pembayaran</option>
                  <option value="dibayar">dibayar</option>
                  <option value="diproses">diproses</option>
                  <option value="dikirim">dikirim</option>
                  <option value="selesai">selesai</option>
                  <option value="dibatalkan">dibatalkan</option>
                  <option value="retur">retur</option>
                </select>

                <input
                  type="text"
                  placeholder="Nomor resi pengiriman"
                  value={
                    trackingInputs[order.id] ??
                    order.shipment.trackingNumber ??
                    ""
                  }
                  onChange={(e) =>
                    setTrackingInputs((prev) => ({
                      ...prev,
                      [order.id]: e.target.value,
                    }))
                  }
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-xs font-mono-code"
                />

                <button
                  type="button"
                  onClick={() =>
                    updateOrderByAdmin(
                      order.id,
                      "dikirim",
                      trackingInputs[order.id] ?? order.shipment.trackingNumber
                    )
                  }
                  className="min-h-[44px] rounded-[6px] bg-[#335443] px-3.5 text-xs font-semibold text-white"
                >
                  Simpan Resi &amp; Kirim
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "review") {
    const filteredReviews = state.reviews.filter((r) => {
      if (reviewFilter === "reported") return r.reportedByUserIds.length > 0;
      if (reviewFilter === "all") return true;
      return r.status === reviewFilter;
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: "Semua" },
              { key: "pending", label: "Menunggu Moderasi" },
              { key: "approved", label: "Disetujui" },
              { key: "hidden", label: "Disembunyikan" },
              { key: "reported", label: "Dilaporkan" },
            ] as const
          ).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setReviewFilter(f.key)}
              className={`min-h-[44px] rounded-[6px] border px-3 text-xs font-semibold ${
                reviewFilter === f.key
                  ? "border-[#231F1D] bg-[#231F1D] text-white"
                  : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredReviews.map((rev) => {
            const targetName =
              rev.targetType === "product"
                ? state.products.find((p) => p.id === rev.targetId)?.name
                : state.bundles.find((b) => b.id === rev.targetId)?.name;

            return (
              <div
                key={rev.id}
                className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#231F1D]">
                      {targetName ?? rev.targetId} ({rev.rating}/5 ★)
                    </p>
                    <p className="text-xs text-[#5C544B]">
                      Oleh {rev.authorDisplay} &middot; Status:{" "}
                      <strong>{rev.status}</strong>
                      {rev.reportedByUserIds.length > 0 &&
                        ` · Dilaporkan ${rev.reportedByUserIds.length}x`}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        moderateReview(rev.id, { type: "approve" })
                      }
                      className="min-h-[44px] rounded-[4px] bg-[#335443] px-3.5 text-xs font-semibold text-white"
                    >
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateReview(rev.id, { type: "hide" })}
                      className="min-h-[44px] rounded-[4px] border border-[#7A7065] px-3.5 text-xs font-semibold"
                    >
                      Sembunyikan
                    </button>
                    <button
                      type="button"
                      onClick={() => moderateReview(rev.id, { type: "delete" })}
                      className="min-h-[44px] rounded-[4px] border border-[#9E2A2B] px-3.5 text-xs font-semibold text-[#9E2A2B]"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                {rev.text && (
                  <p className="text-sm text-[#231F1D]">{rev.text}</p>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Tulis balasan resmi toko..."
                    value={replyDrafts[rev.id] ?? rev.adminReply?.text ?? ""}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({
                        ...prev,
                        [rev.id]: e.target.value,
                      }))
                    }
                    className="flex-1 min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const text = (replyDrafts[rev.id] ?? "").trim();
                      if (!text) return;
                      moderateReview(rev.id, { type: "reply", text });
                    }}
                    className="min-h-[44px] rounded-[6px] bg-[#231F1D] px-4 text-xs font-semibold text-white"
                  >
                    Balas &amp; Setujui
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!voucherCode.trim()) return;
            adminUpsertVoucher({
              id: `vch-${Date.now().toString(36)}`,
              code: voucherCode.trim().toUpperCase(),
              type: "percent",
              value: Math.min(80, Math.max(1, Number(voucherValue) || 10)),
              minSpend: Math.max(0, Number(voucherMin) || 0),
              quota: 100,
              usedCount: 0,
              startsAt: "2026-01-01T00:00:00.000Z",
              endsAt: "2027-12-31T23:59:59.000Z",
              active: true,
            });
            setVoucherCode("");
          }}
          className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3"
        >
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Buat Voucher Promo (FR-PRM-01)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Kode (mis. JURNAL15)"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm uppercase"
            />
            <input
              type="number"
              min={1}
              max={80}
              placeholder="Diskon %"
              value={voucherValue}
              onChange={(e) => setVoucherValue(e.target.value)}
              className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Min. belanja"
              value={voucherMin}
              onChange={(e) => setVoucherMin(e.target.value)}
              className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-4 text-xs font-semibold text-white"
          >
            Simpan Voucher
          </button>

          <div className="pt-3 border-t border-[#DDD5C7] space-y-2 text-xs">
            {state.vouchers.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between py-1"
              >
                <span>
                  <strong className="font-mono-code">{v.code}</strong> ({v.value}
                  {v.type === "percent" ? "%" : " IDR"}, min{" "}
                  {formatRupiah(v.minSpend)}, dipakai {v.usedCount}/{v.quota})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    adminUpsertVoucher({ ...v, active: !v.active })
                  }
                  className="min-h-[44px] px-2 underline font-semibold"
                >
                  {v.active ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            ))}
          </div>
        </form>

        {activeBanner && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminUpsertBanner({ ...activeBanner, title: bannerTitle });
            }}
            className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3"
          >
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              Banner Beranda (FR-PRM-02)
            </h2>
            <input
              type="text"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-[6px] bg-[#231F1D] px-4 text-xs font-semibold text-white"
            >
              Perbarui Judul Banner
            </button>
          </form>
        )}
      </div>

      <div className="lg:col-span-6 space-y-6">
        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Log Aktivitas Admin (FR-ADM-11)
          </h2>
          <ul className="divide-y divide-[#DDD5C7] text-xs max-h-60 overflow-y-auto">
            {state.auditLogs.map((log) => (
              <li key={log.id} className="py-2 flex justify-between gap-2">
                <span>
                  <strong>{log.actorName}</strong>: {log.action} ({log.target})
                </span>
                <span className="text-[#5C544B] shrink-0">
                  {log.createdAt.slice(0, 16).replace("T", " ")}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#231F1D]">
            Mutasi Stok Varian (Audit Trail)
          </h2>
          <ul className="divide-y divide-[#DDD5C7] text-xs max-h-60 overflow-y-auto">
            {state.stockMovements.slice(0, 20).map((mov) => (
              <li key={mov.id} className="py-2 flex justify-between gap-2">
                <span>
                  <span className="font-mono-code">{mov.variantId}</span> &middot;{" "}
                  <strong>{mov.type}</strong> ({mov.qty}) [{mov.reference}]
                </span>
                <span className="text-[#5C544B] shrink-0">
                  {mov.createdAt.slice(0, 16).replace("T", " ")}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";
import { recalculateTargetRating } from "@/lib/business-rules";
import type { TargetType } from "@/lib/types";
import { StarIcon, VerifiedIcon } from "./Icons";
import { useStore } from "./StoreProvider";

export function ReviewSection({
  targetType,
  targetId,
}: {
  targetType: TargetType;
  targetId: string;
}) {
  const { state, currentUser, toggleReviewHelpful, reportReview } = useStore();
  const [sortBy, setSortBy] = useState<
    "newest" | "highest" | "lowest" | "helpful"
  >("newest");
  const [starFilter, setStarFilter] = useState<number | "all">("all");
  const [withPhotoOnly, setWithPhotoOnly] = useState(false);

  const approvedReviews = useMemo(
    () =>
      state.reviews.filter(
        (r) =>
          r.targetType === targetType &&
          r.targetId === targetId &&
          r.status === "approved"
      ),
    [state.reviews, targetType, targetId]
  );

  const ownPendingReviews = useMemo(
    () =>
      currentUser
        ? state.reviews.filter(
            (r) =>
              r.targetType === targetType &&
              r.targetId === targetId &&
              r.userId === currentUser.id &&
              r.status === "pending"
          )
        : [],
    [state.reviews, targetType, targetId, currentUser]
  );

  const summary = useMemo(
    () => recalculateTargetRating(state.reviews, targetType, targetId),
    [state.reviews, targetType, targetId]
  );

  const filteredReviews = useMemo(() => {
    let list = [...approvedReviews];
    if (starFilter !== "all") {
      list = list.filter((r) => r.rating === starFilter);
    }
    if (withPhotoOnly) {
      list = list.filter((r) => r.mediaUrls.length > 0);
    }
    list.sort((a, b) => {
      if (sortBy === "highest") return b.rating - a.rating;
      if (sortBy === "lowest") return a.rating - b.rating;
      if (sortBy === "helpful") {
        return b.helpfulUserIds.length - a.helpfulUserIds.length;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [approvedReviews, starFilter, withPhotoOnly, sortBy]);

  const actorKey = currentUser?.id ?? "guest";

  return (
    <section
      aria-labelledby="ulasan-pembeli-heading"
      className="mt-12 border-t border-[#DDD5C7] pt-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            id="ulasan-pembeli-heading"
            className="font-display text-2xl font-semibold text-[#231F1D]"
          >
            Rating &amp; Ulasan Pembeli Terverifikasi
          </h2>
          <p className="text-sm text-[#5C544B] mt-1">
            Hanya pembeli yang pesanannya berstatus Selesai yang dapat menulis
            ulasan.
          </p>
        </div>

        <Link
          href="/pesanan"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
        >
          Tulis Ulasan dari Pesanan Saya
        </Link>
      </div>

      {ownPendingReviews.length > 0 && (
        <div className="mt-4 rounded-[4px] border border-[#8A5800] bg-[#FFFFFF] p-4 text-sm text-[#231F1D]">
          Anda memiliki {ownPendingReviews.length} ulasan yang sedang menunggu
          moderasi admin sebelum tampil publik.
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl font-semibold text-[#231F1D] tabular-nums">
              {summary.count > 0 ? summary.average.toFixed(1) : "0.0"}
            </span>
            <div>
              <div className="flex items-center gap-1 text-[#8A5800]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    filled={star <= Math.round(summary.average)}
                    className="w-4 h-4"
                  />
                ))}
              </div>
              <p className="text-xs text-[#5C544B] mt-1">
                Berdasarkan {summary.count} ulasan disetujui
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {([5, 4, 3, 2, 1] as const).map((star) => {
              const count = summary.distribution[star];
              const pct =
                summary.count > 0
                  ? Math.round((count / summary.count) * 100)
                  : 0;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    setStarFilter((prev) => (prev === star ? "all" : star))
                  }
                  className={`w-full min-h-[44px] flex items-center gap-2 text-xs rounded-[4px] px-1.5 ${
                    starFilter === star ? "bg-[#F2ECE1] font-semibold" : ""
                  }`}
                >
                  <span className="w-10 text-left text-[#231F1D] tabular-nums">
                    {star} ★
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#F2ECE1] overflow-hidden border border-[#DDD5C7]">
                    <div
                      className="h-full bg-[#8A5800]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-[#5C544B] tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStarFilter("all")}
                className={`min-h-[44px] px-3 rounded-[6px] text-xs font-semibold border ${
                  starFilter === "all"
                    ? "border-[#231F1D] bg-[#231F1D] text-white"
                    : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
                }`}
              >
                Semua Bintang
              </button>
              <button
                type="button"
                onClick={() => setWithPhotoOnly((prev) => !prev)}
                aria-pressed={withPhotoOnly}
                className={`min-h-[44px] px-3 rounded-[6px] text-xs font-semibold border ${
                  withPhotoOnly
                    ? "border-[#335443] bg-[#335443] text-white"
                    : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
                }`}
              >
                Dengan Foto
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="review-sort"
                className="text-xs font-medium text-[#5C544B]"
              >
                Urutkan:
              </label>
              <select
                id="review-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "newest" | "highest" | "lowest" | "helpful"
                  )
                }
                className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm text-[#231F1D]"
              >
                <option value="newest">Terbaru</option>
                <option value="highest">Rating Tertinggi</option>
                <option value="lowest">Rating Terendah</option>
                <option value="helpful">Paling Membantu</option>
              </select>
            </div>
          </div>

          {filteredReviews.length === 0 ? (
            <div className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 text-center space-y-2">
              <p className="text-base font-medium text-[#231F1D]">
                Belum ada ulasan yang sesuai dengan filter ini.
              </p>
              <p className="text-sm text-[#5C544B]">
                Coba tampilkan semua bintang atau jadilah pembeli pertama yang
                mengulas item ini setelah pesanan selesai.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((review) => {
                const helpfulActive = review.helpfulUserIds.includes(actorKey);
                const reported = review.reportedByUserIds.includes(actorKey);
                return (
                  <article
                    key={review.id}
                    className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#231F1D]">
                          {review.authorDisplay}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#335443] px-2 py-0.5 text-[11px] font-semibold text-white">
                          <VerifiedIcon className="w-3.5 h-3.5" />
                          Pembeli Terverifikasi
                        </span>
                      </div>
                      <time className="text-xs text-[#5C544B]">
                        {review.createdAt.slice(0, 10)}
                      </time>
                    </div>

                    <div className="flex items-center gap-1 text-[#8A5800]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <StarIcon
                          key={s}
                          filled={s <= review.rating}
                          className="w-4 h-4"
                        />
                      ))}
                    </div>

                    {review.text && (
                      <p className="text-sm text-[#231F1D] leading-relaxed">
                        {review.text}
                      </p>
                    )}

                    {review.mediaUrls.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {review.mediaUrls.map((media, idx) => (
                          <div
                            key={`${media}-${idx}`}
                            className="rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] px-3 py-2 text-xs text-[#231F1D]"
                          >
                            {media.startsWith("data:image") ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={media}
                                alt={`Lampiran ulasan ${idx + 1}`}
                                className="w-20 h-20 object-cover rounded-[4px]"
                              />
                            ) : (
                              <span>Lampiran foto contoh #{idx + 1}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {review.adminReply && (
                      <div className="rounded-[4px] border-l-2 border-[#335443] bg-[#F2ECE1] p-3 text-xs space-y-1">
                        <p className="font-semibold text-[#231F1D]">
                          Balasan {review.adminReply.authorName}
                        </p>
                        <p className="text-[#231F1D]">{review.adminReply.text}</p>
                      </div>
                    )}

                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => toggleReviewHelpful(review.id)}
                        aria-pressed={helpfulActive}
                        className={`min-h-[44px] inline-flex items-center gap-1.5 rounded-[6px] border px-3 text-xs font-medium ${
                          helpfulActive
                            ? "border-[#335443] bg-[#335443] text-white"
                            : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#F2ECE1]"
                        }`}
                      >
                        Membantu ({review.helpfulUserIds.length})
                      </button>

                      <button
                        type="button"
                        disabled={reported}
                        onClick={() => reportReview(review.id)}
                        className="min-h-[44px] px-2 text-xs font-medium text-[#5C544B] hover:text-[#9E2A2B] disabled:opacity-60"
                      >
                        {reported ? "Sudah dilaporkan" : "Laporkan ulasan"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import React from "react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20 text-center space-y-5">
      <p className="font-mono-code text-sm font-semibold text-[#A93B2A]">
        404
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
        Halaman tidak ditemukan
      </h1>
      <p className="text-sm sm:text-base text-[#5C544B]">
        Tautan yang Anda buka tidak tersedia atau produk telah dipindahkan.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
        >
          Kembali ke Beranda
        </Link>
        <Link
          href="/tema"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-5 text-sm font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
        >
          Lihat Semua Tema
        </Link>
      </div>
    </div>
  );
}

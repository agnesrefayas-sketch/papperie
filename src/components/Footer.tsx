import Link from "next/link";
import React from "react";

export function Footer() {
  return (
    <footer className="no-print border-t border-[#DDD5C7] bg-[#F2ECE1] text-[#231F1D] mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-2xl font-semibold">Paperie</div>
            <p className="text-sm text-[#5C544B] max-w-md leading-relaxed">
              Toko alat tulis, notebook, stiker, washi tape, dan perlengkapan
              journaling yang dikelompokkan berdasarkan tema visual agar mudah
              dipadukan.
            </p>
            <p className="inline-block rounded-[4px] border border-[#DDD5C7] bg-[#FAF7F2] px-3 py-2 text-xs text-[#5C544B]">
              Catatan Prototipe: Wordmark teks, ilustrasi produk, katalog awal,
              dan pembayaran pada versi ini berjalan di penyimpanan browser
              sebagai data contoh.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h2 className="font-display text-base font-semibold">Jelajah Toko</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href="/tema"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Semua Tema Visual
                </Link>
              </li>
              <li>
                <Link
                  href="/produk"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Katalog Produk
                </Link>
              </li>
              <li>
                <Link
                  href="/bundle"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Bundle Hemat
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Wishlist Saya
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h2 className="font-display text-base font-semibold">
              Informasi &amp; Bantuan
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 text-sm">
              <li>
                <Link
                  href="/info/tentang"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Tentang Paperie
                </Link>
              </li>
              <li>
                <Link
                  href="/info/cara-belanja"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Cara Belanja
                </Link>
              </li>
              <li>
                <Link
                  href="/info/pengiriman-retur"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Pengiriman &amp; Retur
                </Link>
              </li>
              <li>
                <Link
                  href="/info/faq"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/info/privasi-syarat"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Privasi &amp; Ketentuan
                </Link>
              </li>
              <li>
                <Link
                  href="/pesanan"
                  className="inline-flex min-h-[44px] items-center text-[#231F1D] hover:text-[#A93B2A]"
                >
                  Lacak Pesanan
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#DDD5C7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#5C544B]">
          <span>Paperie Stationery &amp; Art Shop (IDR)</span>
          <span>Hak cipta prototipe antarmuka 2026</span>
        </div>
      </div>
    </footer>
  );
}

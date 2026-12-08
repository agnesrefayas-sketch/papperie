import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";

const INFO_PAGES: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  tentang: {
    title: "Tentang Paperie",
    subtitle:
      "Toko perlengkapan alat tulis dan journaling yang menata katalog berdasarkan tema visual.",
    sections: [
      {
        heading: "Belanja Berdasarkan Suasana, Bukan Sekadar Kategori Barang",
        body: "Paperie lahir dari kebutuhan menyusun notebook, stiker, washi tape, dan pena dengan satu palet yang serasi. Setiap tema dikurasi agar warna dan karakter bahannya menyatu ketika digunakan di halaman jurnal.",
      },
      {
        heading: "Catatan Mengenai Versi Prototipe Ini",
        body: "Antarmuka ini adalah prototipe interaktif frontend-first yang berjalan di penyimpanan lokal browser. Logo teks Paperie, ilustrasi produk, katalog awal, dan transaksi pembayaran disimulasikan untuk validasi alur pengguna sebelum integrasi database produksi.",
      },
    ],
  },
  "cara-belanja": {
    title: "Cara Belanja & Pembayaran",
    subtitle: "Langkah ringkas memesan produk satuan maupun paket bundle.",
    sections: [
      {
        heading: "1. Pilih Tema atau Paket Bundle",
        body: "Jelajahi halaman Tema untuk melihat produk dan bundle dalam palet senada, atau buka halaman Bundle untuk membandingkan harga satuan normal dan penghematan paket.",
      },
      {
        heading: "2. Checkout Akun atau Tamu (Guest Checkout)",
        body: "Setelah memeriksa keranjang, Anda dapat checkout menggunakan alamat tersimpan di akun maupun sebagai tamu dengan mengisi email dan nomor telepon aktif.",
      },
      {
        heading: "3. Batas Pembayaran 24 Jam",
        body: "Stok varian dan komponen bundle dicadangkan selama 24 jam sejak pesanan dibuat. Jika melewati batas waktu tanpa pembayaran, pesanan otomatis dibatalkan dan stok dikembalikan.",
      },
    ],
  },
  "pengiriman-retur": {
    title: "Pengiriman & Kebijakan Retur",
    subtitle: "Informasi pengemasan kertas, ekspedisi, dan pengajuan komplain.",
    sections: [
      {
        heading: "Pengemasan Aman untuk Kertas & Stiker",
        body: "Notebook dan lembar stiker dikirim menggunakan pelapis karton kaku agar sudut buku dan lembaran kertas tidak terlipat selama transit.",
      },
      {
        heading: "Pengajuan Retur Barang Rusak",
        body: "Apabila pesanan berstatus Selesai diterima dalam kondisi penyok atau tidak sesuai, pelanggan dapat mengajukan retur langsung dari halaman Pesanan Saya dengan menyertakan alasan dan bukti foto.",
      },
    ],
  },
  faq: {
    title: "Pertanyaan yang Sering Diajukan (FAQ)",
    subtitle: "Jawaban mengenai stok bundle, tema, dan ulasan terverifikasi.",
    sections: [
      {
        heading: "Bagaimana stok paket Bundle dihitung?",
        body: "Stok bundle dihitung otomatis dari stok tersedia komponen yang paling terbatas. Jika salah satu isi di dalam bundle habis terjual, status bundle langsung berubah menjadi Stok Habis untuk mencegah overselling.",
      },
      {
        heading: "Siapa saja yang bisa menulis review produk di Paperie?",
        body: "Hanya pembeli dengan akun terdaftar yang telah menyelesaikan pesanan (status Selesai) untuk produk atau bundle terkait, maksimal satu review per item pesanan.",
      },
      {
        heading: "Apakah wishlist tamu hilang setelah saya login?",
        body: "Tidak. Item yang Anda simpan ke wishlist saat belum masuk akan digabungkan otomatis ke akun Anda begitu Anda login atau mendaftar.",
      },
    ],
  },
  "privasi-syarat": {
    title: "Kebijakan Privasi & Ketentuan Layanan",
    subtitle: "Prinsip pengelolaan data pelanggan sesuai UU PDP.",
    sections: [
      {
        heading: "Pengumpulan Data Pesanan & Hak Penghapusan Data",
        body: "Paperie hanya mencatat data yang diperlukan untuk memproses pengiriman dan riwayat transaksi (nama, email, nomor telepon, dan alamat pengiriman). Pengguna terdaftar berhak mengubah profil maupun menghapus akun dan data pribadinya melalui halaman Akun Saya.",
      },
      {
        heading: "Keamanan Informasi Pembayaran",
        body: "Sistem toko tidak menyimpan nomor kartu kredit/debit secara langsung; pemrosesan pembayaran ditangani melalui mitra payment gateway yang terintegrasi lewat webhook.",
      },
    ],
  },
};

export default async function InfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = INFO_PAGES[slug];
  if (!page) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-8">
      <nav aria-label="Breadcrumb" className="text-xs text-[#5C544B]">
        <Link href="/" className="hover:underline">
          Beranda
        </Link>{" "}
        / <span className="text-[#231F1D]">{page.title}</span>
      </nav>

      <header className="space-y-2 border-b border-[#DDD5C7] pb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#231F1D]">
          {page.title}
        </h1>
        <p className="text-base text-[#5C544B]">{page.subtitle}</p>
      </header>

      <div className="space-y-6">
        {page.sections.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 space-y-2"
          >
            <h2 className="font-display text-xl font-semibold text-[#231F1D]">
              {sec.heading}
            </h2>
            <p className="text-sm text-[#231F1D] leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="pt-2">
        <Link
          href="/tema"
          className="min-h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
        >
          Jelajahi Koleksi Tema
        </Link>
      </div>
    </div>
  );
}

# DESIGN.md: Paperie (Stationery & Art Shop)

Status: **Draft untuk Review**
Dial: `ENERGY 2 / RHYTHM 3 / MOTION 2`

---

## 1. Design Read & Arah Produk

- **Produk:** Toko online alat tulis, notebook, stiker, washi tape, dan perlengkapan journaling dengan navigasi berbasis tema visual dan bundle hemat.
- **Audiens:** Pelajar dan mahasiswa (15-25 tahun), pekerja muda pengguna planner (22-35 tahun), kreator scrapbook, dan pembeli hadiah.
- **Bahasa Visual:** **Warm Tactile Paper Atelier**, terinspirasi dari toko alat tulis independen dan tata letak jurnal kertas linen. Ruang putih yang lega menjaga fokus pada produk, sementara warna lembut memberi rasa hangat tanpa terasa seperti aplikasi SaaS gelap atau marketplace penuh diskon.
- **Motif Identitas:** Bingkai tipis menyerupai halaman buku catatan (`1px` ink hairline), lencana stempel datar sudut tegas (`4px`), dan penanda jelas untuk penghematan bundle serta ulasan pembeli terverifikasi.

### Tiga Dial (antislop Part 3)

| Dial | Nilai | Implementasi Nyata di Antarmuka |
|---|---|---|
| **ENERGY** | `2` (Balanced) | Hangat, rapi, berfokus pada produk dan kurasi tema; tanpa efek kilau atau gradien mencolok. |
| **RHYTHM** | `3` (Varied) | Setiap bagian di beranda dan halaman internal memiliki komposisi berbeda: hero split editorial, etalase tema asimetris, blok breakdown bundle berstruktur daftar, grid katalog, blok ulasan terverifikasi, dan footer informasi toko 3 kolom. |
| **MOTION** | `2` (Purposeful) | Transisi halus pada hover kartu produk, buka-tutup mini-cart drawer, perpindahan galeri foto, dan feedback tambah wishlist/keranjang. Tidak ada animasi loop terus-menerus. |

---

## 2. Palet Warna (WCAG AA Terverifikasi)

Seluruh pasangan teks dan batas komponen interaktif telah diuji menggunakan skrip pemeriksa kontras (`contrast-check.py`). Batas palet aktif dijaga tetap ketat: netral kertas, 1 warna aksen utama, dan 2 warna fungsional (R-29).

### Token Dasar & Netral Kertas

| Token | Hex | Kegunaan | Kontras Terukur |
|---|---|---|---|
| `--paper-canvas` | `#FAF7F2` | Latar utama halaman (nuansa kertas washi hangat) | Dasar |
| `--paper-surface` | `#FFFFFF` | Permukaan kartu produk, modal, dan kotak input | Dasar permukaan |
| `--paper-warm` | `#F2ECE1` | Latar blok bundle, ringkasan belanja, dan footer | Dasar sekunder |
| `--ink-primary` | `#231F1D` | Teks utama, judul, harga, tombol sekunder | `15.29:1` di `#FAF7F2`, `13.90:1` di `#F2ECE1` |
| `--ink-muted` | `#5C544B` | Teks deskripsi sekunder, metadata, caption | `6.96:1` di `#FAF7F2`, `6.32:1` di `#F2ECE1` |
| `--border-subtle` | `#DDD5C7` | Garis pemisah struktural antar blok dan kartu | Garis dekoratif/pemisah |
| `--border-control` | `#7A7065` | Batas input, tombol outline, kontrol form | `4.85:1` di `#FFFFFF`, `3.93:1` (`#857A6E`) di `#FAF7F2` (>= 3:1 WCAG 1.4.11) |

### Warna Aksen & Fungsional

| Token | Hex | Kegunaan | Kontras Terukur |
|---|---|---|---|
| `--accent-terracotta` | `#A93B2A` | Satu aksen utama: tombol CTA utama (Tambah ke Keranjang, Checkout), indikator fokus aktif, tanda wishlist terisi | Teks putih di atasnya `6.28:1`; teks aksen di `#FAF7F2` `5.87:1` |
| `--accent-terracotta-hover` | `#8B2E20` | State hover/active tombol aksen utama | Lebih gelap dari `#A93B2A` |
| `--craft-sage` | `#335443` | Status stok tersedia, badge "Hemat Rp X", lencana "Pembeli Terverifikasi" | Teks putih di atasnya `8.43:1`; teks di `#FAF7F2` `7.89:1` |
| `--ochre-star` | `#8A5800` | Khusus ikon bintang rating dan status stok menipis | `5.65:1` di `#FAF7F2`; `6.04:1` di `#FFFFFF` |
| `--danger-ink` | `#9E2A2B` | Pesan error validasi dan status batal/habis (selalu disertai ikon dan teks) | `6.97:1` di `#FAF7F2`; `6.79:1` di `#FDF2F2` |

### Palet Dunia Tema (Khusus Banner/Halaman Tema)

Warna dunia tema hanya aktif pada kartu tema dan banner atas halaman tema terkait agar setiap tema terasa memiliki karakter sendiri tanpa mencemari halaman lain.

| Tema | Latar Banner | Tinta Judul/Isi | Aksen / Badge | Kontras Terukur |
|---|---|---|---|---|
| **Cottagecore** | `#F3EFE4` | `#3D4F39` | `#4A5D44` (teks putih) | Teks `7.69:1`, badge `7.14:1` |
| **Pastel Dream** | `#F9F1F3` | `#5B2B35` | `#8C4250` (teks putih) | Teks `10.26:1`, badge `6.98:1` |
| **Dark Academia** | `#2E231D` | `#F5EDE0` | `#C9B396` (border aksen) | Teks `13.15:1` |
| **Minimalist** | `#F6F5F0` | `#1F1F1F` | `#7A7065` (garis grid halus) | Teks `15.10:1` |
| **Botanical** | `#EFF4EE` | `#264436` | `#264436` (teks putih) | Teks `9.60:1` |
| **Retro Vintage** | `#F6EBD9` | `#4B2E1E` | `#8E4A28` (border aksen) | Teks `10.42:1` |

---

## 3. Tipografi (R-06)

Dipilih untuk mencerminkan karakter toko buku catatan dan alat tulis editorial, bukan font default generik.

- **Display & Headings (`--font-display`):** `Fraunces` (serif editorial dengan lekuk tinta hangat; memberi kesan sampul jurnal dan katalog kurasi).
- **UI, Body & Harga (`--font-sans`):** `Plus Jakarta Sans` (keterbacaan sangat baik untuk teks Bahasa Indonesia di layar kecil, mendukung `font-variant-numeric: tabular-nums` agar daftar harga `Rp 120.000` dan subtotal sejajar vertikal).
- **Kode & Nomor Referensi (`--font-mono`):** `IBM Plex Mono` (hanya dipakai pada SKU, nomor pesanan, dan nomor resi; tidak dipakai untuk judul besar atau label dekoratif).

### Skala Responsif (Mobile-First)

- `H1`: `clamp(1.85rem, 3.6vw, 3rem)` dengan `line-height: 1.15`
- `H2`: `clamp(1.4rem, 2.5vw, 2rem)` dengan `line-height: 1.2`
- `Body`: `1rem` (`16px`), `line-height: 1.6`, maksimal panjang baris baca `65ch`
- `Caption / Metadata`: `0.875rem` (`14px`)

---

## 4. Komponen, Bentuk & Elevasi (R-10, R-11, R-12, R-13)

- **Border Radius Berjenjang (R-11):**
  - `4px` (`rounded-[4px]`): Kartu produk, thumbnail galeri, blok ringkasan, badge stempel status.
  - `6px` (`rounded-[6px]`): Input form, dropdown filter, tombol aksi utama/sekunder.
  - `9999px` (`rounded-full`): Hanya untuk chip filter tema/warna interaktif dan badge angka kecil pada ikon keranjang/wishlist.
- **Elevasi & Glassmorphism (R-10, R-12):**
  - Kartu duduk datar dengan garis batas `1px` dan transisi border tegas saat hover (bukan bayangan besar melayang di semua kartu).
  - Bayangan lembut hanya dipakai pada **mini-cart drawer**, **modal detail/ulasan**, dan **dropdown autocomplete** untuk menandai lapisan overlay.
  - Tidak menggunakan efek glow neon maupun glassmorphism di banyak elemen sekaligus.
- **Target Sentuh & Fokus (R-03, R-32):**
  - Semua tombol, tautan navigasi mobile, ikon wishlist, dan kontrol jumlah item memiliki area sentuh minimal `44 x 44 px`.
  - Seluruh elemen interaktif memakai `:focus-visible` dengan ring `2px solid #A93B2A` dan `outline-offset: 2px`.

---

## 5. Aset Visual, Logo & Data Contoh (R-17, R-18, R-23, R-38)

- **Logo (Placeholder Disetujui):** Menggunakan wordmark tipografi `Paperie` dalam `Fraunces` semi-bold dengan sub-teks kecil `Stationery & Art` dan catatan bahwa logo grafis final belum ditetapkan.
- **Foto Produk & Tema (Prototipe):** Karena belum ada aset fotografi studio nyata, setiap produk dan tema menggunakan **ilustrasi/komposisi SVG produk stationery yang khas** (notebook bertekstur garis/dot, set washi tape, lembar stiker die-cut, pulpen gel, kotak bundle) lengkap dengan label yang jujur bahwa katalog saat ini adalah **data contoh prototipe**.
- **Aturan Kejujuran Data:**
  - Tidak ada angka klaim fiktif (tidak ada "10.000+ pembeli", tidak ada testimoni karangan).
  - Rating rata-rata dihitung langsung dari data ulasan terverifikasi yang ada di store aplikasi.
  - Copywriting Bahasa Indonesia alami, tanpa tanda em dash, tanpa buzzword klise, dan memakai CTA spesifik aksi.

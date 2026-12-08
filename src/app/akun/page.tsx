"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { AlertIcon, StarIcon, TrashIcon } from "@/components/Icons";
import { useStore } from "@/components/StoreProvider";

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

export default function AccountPage() {
  const {
    state,
    hydrated,
    currentUser,
    loginAsUser,
    registerCustomer,
    logout,
    updateProfile,
    saveAddress,
    deleteAddress,
    deleteAccount,
    notify,
  } = useStore();

  const [authTab, setAuthTab] = useState<"login" | "register" | "reset">(
    "login"
  );
  const [loginEmail, setLoginEmail] = useState("nadia@contoh.id");
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");

  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Rumah");
  const [addrRecipient, setAddrRecipient] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrProvince, setAddrProvince] = useState("DKI Jakarta");
  const [addrCity, setAddrCity] = useState("");
  const [addrDistrict, setAddrDistrict] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrFull, setAddrFull] = useState("");
  const [addrDefault, setAddrDefault] = useState(true);

  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.name);
      setProfilePhone(currentUser.phone);
      setAddrRecipient(currentUser.name.replace(/\s*\(.*?\)\s*/g, ""));
      setAddrPhone(currentUser.phone);
    }
  }, [currentUser]);

  const userAddresses = currentUser
    ? state.addresses.filter((a) => a.userId === currentUser.id)
    : [];

  const userReviews = currentUser
    ? state.reviews.filter((r) => r.userId === currentUser.id)
    : [];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const found = state.users.find(
      (u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase()
    );
    if (!found) {
      setAuthError(
        "Email tidak ditemukan pada data contoh. Pilih salah satu akun demo atau daftar baru."
      );
      return;
    }
    loginAsUser(found.id);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = registerCustomer({
      name: regName,
      email: regEmail,
      phone: regPhone,
    });
    if (!res.ok) {
      setAuthError(res.error ?? "Gagal membuat akun.");
      return;
    }
    setRegName("");
    setRegEmail("");
    setRegPhone("");
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage(
      `Tautan simulasi atur ulang kata sandi telah dicatat untuk ${loginEmail}. Pada prototipe ini Anda dapat langsung memilih akun demo di bawah.`
    );
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrRecipient.trim() || !addrFull.trim() || !addrCity.trim()) {
      notify("Lengkapi nama penerima, kota, dan alamat lengkap.", "error");
      return;
    }
    saveAddress({
      label: addrLabel.trim() || "Alamat",
      recipient: addrRecipient.trim(),
      phone: addrPhone.trim(),
      province: addrProvince,
      city: addrCity.trim(),
      district: addrDistrict.trim(),
      postalCode: addrPostal.trim(),
      fullAddress: addrFull.trim(),
      isDefault: addrDefault,
    });
    setShowAddrForm(false);
    setAddrCity("");
    setAddrDistrict("");
    setAddrPostal("");
    setAddrFull("");
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 text-sm text-[#5C544B]">
        Memuat halaman akun...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#231F1D]">
            Akun &amp; Profil Pengguna
          </h1>
          <p className="text-sm text-[#5C544B] mt-1">
            Kelola profil, buku alamat pengiriman, riwayat ulasan, atau beralih
            peran uji coba (pelanggan, tamu, maupun admin).
          </p>
        </div>
        {currentUser && (
          <button
            type="button"
            onClick={logout}
            className="min-h-[44px] self-start rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
          >
            Keluar (Mode Tamu)
          </button>
        )}
      </div>

      <section className="rounded-[4px] border border-[#DDD5C7] bg-[#F2ECE1] p-4 space-y-3">
        <p className="text-xs font-semibold text-[#231F1D]">
          Pengalih Cepat Akun Contoh (Khusus Prototipe)
        </p>
        <div className="flex flex-wrap gap-2">
          {state.users.map((user) => {
            const active = currentUser?.id === user.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => loginAsUser(user.id)}
                className={`min-h-[44px] rounded-[6px] border px-3 text-xs font-semibold ${
                  active
                    ? "border-[#231F1D] bg-[#231F1D] text-white"
                    : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#FAF7F2]"
                }`}
              >
                {user.name} ({user.role})
              </button>
            );
          })}
          <button
            type="button"
            onClick={logout}
            className={`min-h-[44px] rounded-[6px] border px-3 text-xs font-semibold ${
              !currentUser
                ? "border-[#A93B2A] bg-[#A93B2A] text-white"
                : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
            }`}
          >
            Tamu (Belum Login)
          </button>
        </div>
      </section>

      {!currentUser ? (
        <section className="max-w-xl rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-6 space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-[#DDD5C7] pb-3">
            {(
              [
                { id: "login", label: "Masuk" },
                { id: "register", label: "Daftar Baru" },
                { id: "reset", label: "Lupa Kata Sandi" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAuthTab(tab.id);
                  setAuthError(null);
                  setResetMessage(null);
                }}
                className={`min-h-[44px] rounded-[6px] px-4 text-sm font-semibold border ${
                  authTab === tab.id
                    ? "border-[#231F1D] bg-[#231F1D] text-white"
                    : "border-[#7A7065] bg-[#FFFFFF] text-[#231F1D]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {authTab === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Email Akun
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                />
              </div>
              <p className="text-xs text-[#5C544B]">
                Contoh email: <code>nadia@contoh.id</code>,{" "}
                <code>rina@contoh.id</code>, atau <code>admin@paperie.id</code>.
                Wishlist dan keranjang tamu akan otomatis digabung saat masuk.
              </p>
              {authError && (
                <div className="rounded-[4px] border border-[#9E2A2B] bg-[#FDF2F2] p-3 flex items-center gap-2 text-xs text-[#9E2A2B]">
                  <AlertIcon className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
              >
                Masuk ke Akun
              </button>
            </form>
          )}

          {authTab === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Email *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Nomor Telepon
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                />
              </div>
              {authError && (
                <p className="text-xs text-[#9E2A2B]">{authError}</p>
              )}
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-sm font-semibold text-white hover:bg-[#8B2E20]"
              >
                Buat Akun &amp; Gabungkan Wishlist
              </button>
            </form>
          )}

          {authTab === "reset" && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-semibold text-[#231F1D] mb-1"
                >
                  Email Terdaftar
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                />
              </div>
              {resetMessage && (
                <p className="text-xs text-[#335443] font-medium">
                  {resetMessage}
                </p>
              )}
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-[6px] bg-[#231F1D] px-5 text-sm font-semibold text-white"
              >
                Kirim Tautan Atur Ulang (Simulasi)
              </button>
            </form>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                  Profil Pengguna
                </h2>
                <span className="rounded-[4px] bg-[#F2ECE1] px-2.5 py-0.5 text-xs font-semibold text-[#231F1D]">
                  {currentUser.role}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateProfile({ name: profileName, phone: profilePhone });
                }}
                className="space-y-3"
              >
                <div>
                  <label
                    htmlFor="prof-name"
                    className="block text-xs font-semibold text-[#231F1D] mb-1"
                  >
                    Nama
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-email"
                    className="block text-xs font-semibold text-[#231F1D] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    disabled
                    value={currentUser.email}
                    className="w-full min-h-[44px] rounded-[6px] border border-[#DDD5C7] bg-[#FAF7F2] px-3 text-sm text-[#5C544B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prof-phone"
                    className="block text-xs font-semibold text-[#231F1D] mb-1"
                  >
                    Nomor Telepon
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-4 text-sm font-semibold text-white hover:bg-[#8B2E20]"
                >
                  Simpan Profil
                </button>
              </form>
            </section>

            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#231F1D]">
                Pintasan Akun
              </h2>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/pesanan"
                  className="min-h-[44px] inline-flex items-center rounded-[6px] border border-[#7A7065] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                >
                  Pesanan Saya
                </Link>
                <Link
                  href="/wishlist"
                  className="min-h-[44px] inline-flex items-center rounded-[6px] border border-[#7A7065] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                >
                  Wishlist Saya
                </Link>
                {currentUser.role !== "customer" && (
                  <Link
                    href="/admin"
                    className="min-h-[44px] inline-flex items-center rounded-[6px] bg-[#335443] px-3.5 text-xs font-semibold text-white"
                  >
                    Buka Panel Admin
                  </Link>
                )}
              </div>

              {currentUser.role === "customer" && (
                <div className="pt-3 border-t border-[#DDD5C7] space-y-2">
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="min-h-[44px] text-xs font-semibold text-[#9E2A2B] underline"
                    >
                      Hapus Akun &amp; Data Pribadi (UU PDP)
                    </button>
                  ) : (
                    <div className="rounded-[4px] border border-[#9E2A2B] bg-[#FDF2F2] p-3 space-y-2">
                      <p className="text-xs text-[#9E2A2B]">
                        Data profil, buku alamat, wishlist, dan keranjang akun
                        ini akan dihapus permanen. Lanjutkan?
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            deleteAccount();
                            setConfirmDelete(false);
                          }}
                          className="min-h-[44px] rounded-[4px] bg-[#9E2A2B] px-3.5 text-xs font-semibold text-white"
                        >
                          Ya, Hapus Akun
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="min-h-[44px] rounded-[4px] border border-[#7A7065] bg-[#FFFFFF] px-3.5 text-xs font-semibold"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                  Buku Alamat ({userAddresses.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((p) => !p)}
                  className="min-h-[44px] rounded-[6px] border border-[#7A7065] px-3.5 text-xs font-semibold text-[#231F1D] hover:bg-[#F2ECE1]"
                >
                  {showAddrForm ? "Tutup Form" : "+ Tambah Alamat"}
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleSaveAddress}
                  className="rounded-[4px] border border-[#DDD5C7] bg-[#FAF7F2] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    type="text"
                    placeholder="Label (mis. Kos Depok)"
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Nama Penerima *"
                    value={addrRecipient}
                    onChange={(e) => setAddrRecipient(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Nomor Telepon *"
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  />
                  <select
                    value={addrProvince}
                    onChange={(e) => setAddrProvince(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  >
                    {PROVINCE_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Kota / Kabupaten *"
                    value={addrCity}
                    onChange={(e) => setAddrCity(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kecamatan *"
                    value={addrDistrict}
                    onChange={(e) => setAddrDistrict(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Kode Pos *"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    className="min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] px-3 text-sm"
                  />
                  <label className="min-h-[44px] flex items-center gap-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={addrDefault}
                      onChange={(e) => setAddrDefault(e.target.checked)}
                      className="w-4 h-4 accent-[#A93B2A]"
                    />
                    Jadikan alamat utama
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Alamat lengkap (Jalan, nomor rumah, patokan) *"
                    value={addrFull}
                    onChange={(e) => setAddrFull(e.target.value)}
                    className="sm:col-span-2 rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] p-3 text-sm"
                  />
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-[6px] bg-[#A93B2A] px-5 text-xs font-semibold text-white"
                    >
                      Simpan Alamat
                    </button>
                  </div>
                </form>
              )}

              {userAddresses.length === 0 ? (
                <p className="text-sm text-[#5C544B]">
                  Belum ada alamat tersimpan. Tambahkan alamat untuk mempercepat
                  checkout.
                </p>
              ) : (
                <div className="space-y-3">
                  {userAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="rounded-[4px] border border-[#DDD5C7] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#231F1D]">
                            {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="rounded-[4px] bg-[#335443] px-2 py-0.5 text-[11px] font-semibold text-white">
                              Utama
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#231F1D]">
                          {addr.recipient} ({addr.phone})
                        </p>
                        <p className="text-xs text-[#5C544B]">
                          {addr.fullAddress}, {addr.district}, {addr.city},{" "}
                          {addr.province} {addr.postalCode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteAddress(addr.id)}
                        aria-label={`Hapus alamat ${addr.label}`}
                        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] text-[#9E2A2B] hover:bg-[#FDF2F2]"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-[4px] border border-[#DDD5C7] bg-[#FFFFFF] p-5 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#231F1D]">
                Ulasan Saya ({userReviews.length})
              </h2>
              {userReviews.length === 0 ? (
                <p className="text-sm text-[#5C544B]">
                  Anda belum menulis ulasan produk. Ulasan dapat dikirim dari
                  halaman Pesanan Saya setelah pesanan selesai.
                </p>
              ) : (
                <div className="space-y-3">
                  {userReviews.map((rev) => {
                    const targetName =
                      rev.targetType === "product"
                        ? state.products.find((p) => p.id === rev.targetId)?.name
                        : state.bundles.find((b) => b.id === rev.targetId)?.name;
                    return (
                      <div
                        key={rev.id}
                        className="rounded-[4px] border border-[#DDD5C7] p-3.5 text-sm space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#231F1D]">
                            {targetName ?? "Item"}
                          </span>
                          <span className="text-xs font-medium text-[#5C544B]">
                            {rev.status === "approved"
                              ? "Disetujui"
                              : rev.status === "pending"
                              ? "Menunggu Moderasi"
                              : "Disembunyikan"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[#8A5800]">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <StarIcon
                              key={s}
                              filled={s <= rev.rating}
                              className="w-3.5 h-3.5"
                            />
                          ))}
                        </div>
                        {rev.text && (
                          <p className="text-xs text-[#5C544B]">{rev.text}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

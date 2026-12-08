"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { formatRupiah, getProductPriceRange } from "@/lib/business-rules";
import {
  BagIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
} from "./Icons";
import { useStore } from "./StoreProvider";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, hydrated, currentUser, cart, wishlist, setMiniCartOpen } =
    useStore();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchFocused(false);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length < 2) return null;

    const matchingThemes = state.themes
      .filter((t) => t.active && t.name.toLowerCase().includes(trimmed))
      .slice(0, 3);

    const matchingProducts = state.products
      .filter(
        (p) =>
          p.status === "active" &&
          (p.name.toLowerCase().includes(trimmed) ||
            p.description.toLowerCase().includes(trimmed))
      )
      .slice(0, 4);

    const matchingBundles = state.bundles
      .filter(
        (b) =>
          b.status === "active" && b.name.toLowerCase().includes(trimmed)
      )
      .slice(0, 2);

    return { matchingThemes, matchingProducts, matchingBundles };
  }, [query, state.themes, state.products, state.bundles]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchFocused(false);
    router.push(trimmed ? `/cari?q=${encodeURIComponent(trimmed)}` : "/cari");
  };

  const navItems = [
    { href: "/tema", label: "Tema" },
    { href: "/produk", label: "Produk" },
    { href: "/bundle", label: "Bundle" },
    { href: "/pesanan", label: "Pesanan" },
    { href: "/admin", label: "Admin" },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#DDD5C7] bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] text-sm font-medium text-[#231F1D]"
            >
              {mobileMenuOpen ? (
                <CloseIcon className="w-4 h-4" />
              ) : (
                <MenuIcon className="w-4 h-4" />
              )}
              <span>Menu</span>
            </button>

            <Link
              href="/"
              className="flex flex-col leading-none min-h-[44px] justify-center"
            >
              <span className="font-display text-2xl font-semibold text-[#231F1D]">
                Paperie
              </span>
              <span className="text-[11px] font-medium text-[#5C544B]">
                Stationery &amp; Art
              </span>
            </Link>
          </div>

          <nav
            aria-label="Navigasi utama"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`min-h-[44px] inline-flex items-center px-3 rounded-[6px] text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#F2ECE1] text-[#231F1D] underline decoration-[#A93B2A] decoration-2 underline-offset-4"
                      : "text-[#231F1D] hover:bg-[#F2ECE1]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div
            ref={searchWrapRef}
            className="relative hidden md:block flex-1 max-w-xs"
          >
            <form onSubmit={handleSearchSubmit} role="search">
              <label htmlFor="navbar-search" className="sr-only">
                Cari produk, tema, atau bundle
              </label>
              <div className="relative flex items-center">
                <input
                  id="navbar-search"
                  type="search"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Cari notebook, tema, washi..."
                  className="w-full min-h-[44px] rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] pl-3 pr-11 text-sm text-[#231F1D] placeholder:text-[#5C544B]"
                />
                <button
                  type="submit"
                  aria-label="Cari"
                  className="absolute right-0 top-0 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5C544B] hover:text-[#231F1D]"
                >
                  <SearchIcon className="w-4 h-4" />
                </button>
              </div>
            </form>

            {searchFocused && suggestions && (
              <div
                role="listbox"
                aria-label="Saran pencarian"
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] p-2 shadow-lg"
              >
                {suggestions.matchingThemes.length === 0 &&
                suggestions.matchingProducts.length === 0 &&
                suggestions.matchingBundles.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-[#5C544B]">
                    Tidak ada saran langsung. Tekan Enter untuk pencarian penuh.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {suggestions.matchingThemes.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-xs font-semibold text-[#5C544B]">
                          Tema
                        </p>
                        {suggestions.matchingThemes.map((theme) => (
                          <Link
                            key={theme.id}
                            href={`/tema/${theme.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between min-h-[44px] rounded-[4px] px-2 text-sm text-[#231F1D] hover:bg-[#F2ECE1]"
                          >
                            <span>{theme.name}</span>
                            <span className="text-xs text-[#5C544B]">Tema</span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {suggestions.matchingBundles.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-xs font-semibold text-[#5C544B]">
                          Bundle
                        </p>
                        {suggestions.matchingBundles.map((bundle) => (
                          <Link
                            key={bundle.id}
                            href={`/bundle/${bundle.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between gap-2 min-h-[44px] rounded-[4px] px-2 text-sm text-[#231F1D] hover:bg-[#F2ECE1]"
                          >
                            <span className="truncate">{bundle.name}</span>
                            <span className="tabular-nums text-xs font-semibold text-[#335443] shrink-0">
                              {formatRupiah(bundle.bundlePrice)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                    {suggestions.matchingProducts.length > 0 && (
                      <div>
                        <p className="px-2 py-1 text-xs font-semibold text-[#5C544B]">
                          Produk
                        </p>
                        {suggestions.matchingProducts.map((product) => {
                          const price = getProductPriceRange(product).min;
                          return (
                            <Link
                              key={product.id}
                              href={`/produk/${product.slug}`}
                              onClick={() => setSearchFocused(false)}
                              className="flex items-center justify-between gap-2 min-h-[44px] rounded-[4px] px-2 text-sm text-[#231F1D] hover:bg-[#F2ECE1]"
                            >
                              <span className="truncate">{product.name}</span>
                              <span className="tabular-nums text-xs font-semibold text-[#231F1D] shrink-0">
                                {formatRupiah(price)}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/cari"
              aria-label="Cari produk"
              className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] text-[#231F1D] hover:bg-[#F2ECE1]"
            >
              <SearchIcon className="w-5 h-5" />
            </Link>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${hydrated ? wishlistCount : 0} item)`}
              className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[6px] text-[#231F1D] hover:bg-[#F2ECE1]"
            >
              <HeartIcon className="w-5 h-5" />
              {hydrated && wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#A93B2A] text-[11px] font-semibold text-white flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              aria-label={`Buka keranjang (${hydrated ? cartCount : 0} item)`}
              className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 rounded-[6px] border border-[#7A7065] bg-[#FFFFFF] text-[#231F1D] hover:bg-[#F2ECE1]"
            >
              <BagIcon className="w-5 h-5" />
              <span className="text-sm font-semibold tabular-nums">
                {hydrated ? cartCount : 0}
              </span>
            </button>

            <Link
              href="/akun"
              className="hidden sm:inline-flex min-h-[44px] items-center px-3 rounded-[6px] bg-[#F2ECE1] border border-[#DDD5C7] text-sm font-medium text-[#231F1D] hover:border-[#7A7065]"
            >
              {hydrated && currentUser
                ? currentUser.name.split(" ")[0]
                : "Masuk / Tamu"}
            </Link>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi seluler"
            className="lg:hidden border-t border-[#DDD5C7] py-3 space-y-1"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center min-h-[44px] px-3 rounded-[6px] text-base font-medium text-[#231F1D] hover:bg-[#F2ECE1]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/akun"
              className="flex items-center min-h-[44px] px-3 rounded-[6px] text-base font-medium text-[#231F1D] hover:bg-[#F2ECE1]"
            >
              {hydrated && currentUser
                ? `Akun: ${currentUser.name}`
                : "Masuk / Daftar"}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

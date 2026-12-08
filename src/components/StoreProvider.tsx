"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createInitialStoreState } from "@/lib/seed-data";
import {
  addToCartInState,
  cancelOrderInState,
  checkoutOrderInState,
  editOrDeleteReviewInState,
  getActiveCart,
  getActiveWishlist,
  loadStoreState,
  loginUserInState,
  logoutInState,
  moderateReviewInState,
  registerCustomerInState,
  resetStoreState,
  saveAddressInState,
  saveCartItemForLaterInState,
  saveStoreState,
  simulatePaymentWebhookInState,
  submitReviewInState,
  toggleWishlistInState,
  updateCartQtyInState,
  updateOrderStatusByAdminInState,
} from "@/lib/store";
import {
  adminAdjustVariantStockInState,
  adminImportProductsCsvInState,
  adminUpsertBannerInState,
  adminUpsertBundleInState,
  adminUpsertProductInState,
  adminUpsertThemeInState,
  adminUpsertVoucherInState,
  deleteAddressInState,
  deleteCustomerAccountInState,
  markOrderCompletedInState,
  moveWishlistToCartInState,
  reorderFromOrderInState,
  reportReviewInState,
  submitReturnRequestInState,
  toggleReviewHelpfulInState,
  updateProfileInState,
} from "@/lib/store-actions";
import type {
  Address,
  Bundle,
  CartItem,
  Order,
  OrderStatus,
  PaperieStoreState,
  PaymentMethod,
  Product,
  PromoBanner,
  ShippingAddressSnapshot,
  ShippingOption,
  TargetType,
  Theme,
  User,
  Voucher,
  WishlistItem,
} from "@/lib/types";

interface ToastMessage {
  id: string;
  text: string;
  tone: "info" | "success" | "error";
}

interface StoreContextValue {
  state: PaperieStoreState;
  hydrated: boolean;
  currentUser: User | null;
  cart: CartItem[];
  wishlist: WishlistItem[];
  miniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  notify: (text: string, tone?: "info" | "success" | "error") => void;
  updateState: (updater: (prev: PaperieStoreState) => PaperieStoreState) => void;
  toggleWishlist: (targetType: TargetType, targetId: string, variantId?: string) => void;
  isWishlisted: (targetType: TargetType, targetId: string, variantId?: string) => boolean;
  addToCart: (input: {
    targetType: TargetType;
    targetId: string;
    variantId?: string;
    qty?: number;
    openDrawer?: boolean;
  }) => { ok: boolean; error?: string };
  updateCartQty: (cartItemId: string, nextQty: number) => { ok: boolean; error?: string };
  saveCartForLater: (cartItemId: string) => void;
  moveWishlistToCart: (wishlistItemId: string, removeAfterMove?: boolean) => { ok: boolean; error?: string };
  loginAsUser: (userId: string) => void;
  registerCustomer: (input: { name: string; email: string; phone: string }) => { ok: boolean; error?: string };
  logout: () => void;
  checkoutOrder: (input: {
    address: ShippingAddressSnapshot;
    guestEmail?: string;
    guestPhone?: string;
    shippingOption: ShippingOption;
    paymentMethod: PaymentMethod;
    voucherCode?: string;
    note?: string;
    giftCardMessage?: string;
  }) => { ok: true; order: Order } | { ok: false; error: string };
  simulatePaymentWebhook: (orderId: string, outcome: "paid" | "expired") => void;
  cancelOrder: (orderId: string) => { ok: boolean; error?: string };
  markOrderCompleted: (orderId: string) => void;
  submitReturnRequest: (orderId: string, reason: string, photoDataUrls: string[]) => { ok: boolean; error?: string };
  reorderFromOrder: (order: Order) => { ok: boolean; error?: string };
  submitReview: (input: {
    orderId: string;
    orderItemId: string;
    rating: 1 | 2 | 3 | 4 | 5;
    text: string;
    mediaUrls: string[];
  }) => { ok: boolean; error?: string };
  editOrDeleteReview: (
    reviewId: string,
    action: { type: "edit"; rating: 1 | 2 | 3 | 4 | 5; text: string } | { type: "delete" }
  ) => { ok: boolean; error?: string };
  toggleReviewHelpful: (reviewId: string) => void;
  reportReview: (reviewId: string) => void;
  moderateReview: (
    reviewId: string,
    action: { type: "approve" } | { type: "hide" } | { type: "delete" } | { type: "reply"; text: string }
  ) => void;
  updateOrderByAdmin: (orderId: string, status: OrderStatus, trackingNumber?: string) => void;
  saveAddress: (address: Omit<Address, "id" | "userId"> & { id?: string }) => void;
  deleteAddress: (addressId: string) => void;
  updateProfile: (input: { name: string; phone: string }) => { ok: boolean; error?: string };
  deleteAccount: () => void;
  adminUpsertProduct: (product: Product) => void;
  adminUpsertTheme: (theme: Theme) => void;
  adminUpsertBundle: (bundle: Bundle) => { ok: boolean; warning?: string; error?: string };
  adminAdjustStock: (productId: string, variantId: string, targetStock: number) => void;
  adminUpsertVoucher: (voucher: Voucher) => void;
  adminUpsertBanner: (banner: PromoBanner) => void;
  adminImportCsv: (csvText: string) => { ok: boolean; importedCount?: number; error?: string };
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PaperieStoreState>(() => createInitialStoreState());
  const [hydrated, setHydrated] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const loaded = loadStoreState();
    setState(loaded);
    setHydrated(true);
  }, []);

  const notify = useCallback(
    (text: string, tone: "info" | "success" | "error" = "info") => {
      const id = `toast-${Date.now()}`;
      setToast({ id, text, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateState = useCallback(
    (updater: (prev: PaperieStoreState) => PaperieStoreState) => {
      setState((prev) => {
        const next = updater(prev);
        saveStoreState(next);
        return next;
      });
    },
    []
  );

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const cart = useMemo(() => getActiveCart(state), [state]);
  const wishlist = useMemo(() => getActiveWishlist(state), [state]);

  const isWishlisted = useCallback(
    (targetType: TargetType, targetId: string, variantId?: string) => {
      return wishlist.some(
        (w) =>
          w.targetType === targetType &&
          w.targetId === targetId &&
          (variantId === undefined || (w.variantId ?? "") === variantId)
      );
    },
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (targetType: TargetType, targetId: string, variantId?: string) => {
      let wasAdded = false;
      updateState((prev) => {
        const res = toggleWishlistInState(prev, targetType, targetId, variantId);
        wasAdded = res.added;
        return res.state;
      });
      notify(
        wasAdded ? "Disimpan ke wishlist Anda." : "Dihapus dari wishlist.",
        "success"
      );
    },
    [updateState, notify]
  );

  const addToCart = useCallback(
    (input: {
      targetType: TargetType;
      targetId: string;
      variantId?: string;
      qty?: number;
      openDrawer?: boolean;
    }) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = addToCartInState(prev, {
          targetType: input.targetType,
          targetId: input.targetId,
          variantId: input.variantId,
          qty: input.qty ?? 1,
        });
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        if (input.openDrawer !== false) {
          setMiniCartOpen(true);
        } else {
          notify("Berhasil ditambahkan ke keranjang.", "success");
        }
      } else if (outcome.error) {
        notify(outcome.error, "error");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const updateCartQty = useCallback(
    (cartItemId: string, nextQty: number) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = updateCartQtyInState(prev, cartItemId, nextQty);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (!outcome.ok && outcome.error) {
        notify(outcome.error, "error");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const saveCartForLater = useCallback(
    (cartItemId: string) => {
      updateState((prev) => saveCartItemForLaterInState(prev, cartItemId));
      notify("Item dipindahkan ke wishlist.", "success");
    },
    [updateState, notify]
  );

  const moveWishlistToCart = useCallback(
    (wishlistItemId: string, removeAfterMove = false) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = moveWishlistToCartInState(prev, wishlistItemId, removeAfterMove);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        setMiniCartOpen(true);
      } else if (outcome.error) {
        notify(outcome.error, "error");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const loginAsUser = useCallback(
    (userId: string) => {
      updateState((prev) => loginUserInState(prev, userId));
      notify("Berhasil masuk ke akun.", "success");
    },
    [updateState, notify]
  );

  const registerCustomer = useCallback(
    (input: { name: string; email: string; phone: string }) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = registerCustomerInState(prev, input);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) notify("Akun berhasil dibuat.", "success");
      return outcome;
    },
    [updateState, notify]
  );

  const logout = useCallback(() => {
    updateState((prev) => logoutInState(prev));
    notify("Anda telah keluar dari akun.", "info");
  }, [updateState, notify]);

  const checkoutOrder = useCallback(
    (input: {
      address: ShippingAddressSnapshot;
      guestEmail?: string;
      guestPhone?: string;
      shippingOption: ShippingOption;
      paymentMethod: PaymentMethod;
      voucherCode?: string;
      note?: string;
      giftCardMessage?: string;
    }): { ok: true; order: Order } | { ok: false; error: string } => {
      let result: { ok: true; order: Order } | { ok: false; error: string } = {
        ok: false,
        error: "Checkout gagal diproses.",
      };
      updateState((prev) => {
        const res = checkoutOrderInState(prev, input);
        if (res.ok) {
          result = { ok: true, order: res.order };
          return res.state;
        }
        result = { ok: false, error: res.error };
        return prev;
      });
      return result;
    },
    [updateState]
  );

  const simulatePaymentWebhook = useCallback(
    (orderId: string, outcome: "paid" | "expired") => {
      updateState((prev) => simulatePaymentWebhookInState(prev, orderId, outcome));
      notify(
        outcome === "paid"
          ? "Webhook pembayaran diterima: pesanan dibayar dan stok dikurangi."
          : "Pesanan kedaluwarsa: reservasi stok dikembalikan.",
        outcome === "paid" ? "success" : "info"
      );
    },
    [updateState, notify]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = cancelOrderInState(prev, orderId);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      notify(
        outcome.ok ? "Pesanan dibatalkan dan stok dikembalikan." : outcome.error ?? "Gagal membatalkan.",
        outcome.ok ? "success" : "error"
      );
      return outcome;
    },
    [updateState, notify]
  );

  const markOrderCompleted = useCallback(
    (orderId: string) => {
      updateState((prev) => markOrderCompletedInState(prev, orderId));
      notify("Pesanan ditandai selesai. Anda sekarang dapat menulis ulasan.", "success");
    },
    [updateState, notify]
  );

  const submitReturnRequest = useCallback(
    (orderId: string, reason: string, photoDataUrls: string[]) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = submitReturnRequestInState(prev, orderId, reason, photoDataUrls);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) notify("Pengajuan retur dikirim.", "success");
      return outcome;
    },
    [updateState, notify]
  );

  const reorderFromOrder = useCallback(
    (order: Order) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = reorderFromOrderInState(prev, order);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        setMiniCartOpen(true);
      } else if (outcome.error) {
        notify(outcome.error, "error");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const submitReview = useCallback(
    (input: {
      orderId: string;
      orderItemId: string;
      rating: 1 | 2 | 3 | 4 | 5;
      text: string;
      mediaUrls: string[];
    }) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = submitReviewInState(prev, input);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        notify("Ulasan dikirim dan menunggu moderasi admin.", "success");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const editOrDeleteReview = useCallback(
    (
      reviewId: string,
      action: { type: "edit"; rating: 1 | 2 | 3 | 4 | 5; text: string } | { type: "delete" }
    ) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = editOrDeleteReviewInState(prev, reviewId, action);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        notify(action.type === "delete" ? "Ulasan dihapus." : "Ulasan diperbarui.", "success");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const toggleReviewHelpful = useCallback(
    (reviewId: string) => {
      updateState((prev) => toggleReviewHelpfulInState(prev, reviewId));
    },
    [updateState]
  );

  const reportReview = useCallback(
    (reviewId: string) => {
      updateState((prev) => reportReviewInState(prev, reviewId));
      notify("Laporan ulasan dicatat untuk ditinjau moderator.", "info");
    },
    [updateState, notify]
  );

  const moderateReview = useCallback(
    (
      reviewId: string,
      action: { type: "approve" } | { type: "hide" } | { type: "delete" } | { type: "reply"; text: string }
    ) => {
      updateState((prev) => moderateReviewInState(prev, reviewId, action));
      notify("Status ulasan dan rating produk diperbarui.", "success");
    },
    [updateState, notify]
  );

  const updateOrderByAdmin = useCallback(
    (orderId: string, status: OrderStatus, trackingNumber?: string) => {
      updateState((prev) => updateOrderStatusByAdminInState(prev, orderId, status, trackingNumber));
      notify("Status pesanan diperbarui.", "success");
    },
    [updateState, notify]
  );

  const saveAddress = useCallback(
    (address: Omit<Address, "id" | "userId"> & { id?: string }) => {
      updateState((prev) => saveAddressInState(prev, address));
      notify("Alamat disimpan.", "success");
    },
    [updateState, notify]
  );

  const deleteAddress = useCallback(
    (addressId: string) => {
      updateState((prev) => deleteAddressInState(prev, addressId));
      notify("Alamat dihapus.", "info");
    },
    [updateState, notify]
  );

  const updateProfile = useCallback(
    (input: { name: string; phone: string }) => {
      let outcome: { ok: boolean; error?: string } = { ok: false };
      updateState((prev) => {
        const res = updateProfileInState(prev, input);
        if (res.ok) {
          outcome = { ok: true };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) notify("Profil diperbarui.", "success");
      return outcome;
    },
    [updateState, notify]
  );

  const deleteAccount = useCallback(() => {
    updateState((prev) => deleteCustomerAccountInState(prev));
    notify("Akun pelanggan dan data pribadinya dihapus.", "info");
  }, [updateState, notify]);

  const adminUpsertProduct = useCallback(
    (product: Product) => {
      updateState((prev) => adminUpsertProductInState(prev, product));
      notify(`Produk "${product.name}" disimpan.`, "success");
    },
    [updateState, notify]
  );

  const adminUpsertTheme = useCallback(
    (theme: Theme) => {
      updateState((prev) => adminUpsertThemeInState(prev, theme));
      notify(`Tema "${theme.name}" disimpan.`, "success");
    },
    [updateState, notify]
  );

  const adminUpsertBundle = useCallback(
    (bundle: Bundle) => {
      let outcome: { ok: boolean; warning?: string; error?: string } = { ok: false };
      updateState((prev) => {
        const res = adminUpsertBundleInState(prev, bundle);
        if (res.ok) {
          outcome = { ok: true, warning: res.warning };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        notify(
          outcome.warning ?? `Bundle "${bundle.name}" disimpan.`,
          outcome.warning ? "info" : "success"
        );
      }
      return outcome;
    },
    [updateState, notify]
  );

  const adminAdjustStock = useCallback(
    (productId: string, variantId: string, targetStock: number) => {
      updateState((prev) =>
        adminAdjustVariantStockInState(prev, productId, variantId, targetStock)
      );
      notify("Stok varian diperbarui.", "success");
    },
    [updateState, notify]
  );

  const adminUpsertVoucher = useCallback(
    (voucher: Voucher) => {
      updateState((prev) => adminUpsertVoucherInState(prev, voucher));
      notify(`Voucher ${voucher.code} disimpan.`, "success");
    },
    [updateState, notify]
  );

  const adminUpsertBanner = useCallback(
    (banner: PromoBanner) => {
      updateState((prev) => adminUpsertBannerInState(prev, banner));
      notify("Banner promosi diperbarui.", "success");
    },
    [updateState, notify]
  );

  const adminImportCsv = useCallback(
    (csvText: string) => {
      let outcome: { ok: boolean; importedCount?: number; error?: string } = { ok: false };
      updateState((prev) => {
        const res = adminImportProductsCsvInState(prev, csvText);
        if (res.ok) {
          outcome = { ok: true, importedCount: res.importedCount };
          return res.state;
        }
        outcome = { ok: false, error: res.error };
        return prev;
      });
      if (outcome.ok) {
        notify(`Berhasil mengimpor ${outcome.importedCount} produk CSV.`, "success");
      }
      return outcome;
    },
    [updateState, notify]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetStoreState();
    setState(fresh);
    notify("Data prototipe dikembalikan ke kondisi awal.", "info");
  }, [notify]);

  const value: StoreContextValue = {
    state,
    hydrated,
    currentUser,
    cart,
    wishlist,
    miniCartOpen,
    setMiniCartOpen,
    toast,
    dismissToast: () => setToast(null),
    notify,
    updateState,
    toggleWishlist,
    isWishlisted,
    addToCart,
    updateCartQty,
    saveCartForLater,
    moveWishlistToCart,
    loginAsUser,
    registerCustomer,
    logout,
    checkoutOrder,
    simulatePaymentWebhook,
    cancelOrder,
    markOrderCompleted,
    submitReturnRequest,
    reorderFromOrder,
    submitReview,
    editOrDeleteReview,
    toggleReviewHelpful,
    reportReview,
    moderateReview,
    updateOrderByAdmin,
    saveAddress,
    deleteAddress,
    updateProfile,
    deleteAccount,
    adminUpsertProduct,
    adminUpsertTheme,
    adminUpsertBundle,
    adminAdjustStock,
    adminUpsertVoucher,
    adminUpsertBanner,
    adminImportCsv,
    resetDemoData,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-[6px] border px-4 py-3 text-sm shadow-md flex items-center gap-3 bg-[#FFFFFF]"
          style={{
            borderColor:
              toast.tone === "error"
                ? "#9E2A2B"
                : toast.tone === "success"
                ? "#335443"
                : "#7A7065",
            color: toast.tone === "error" ? "#9E2A2B" : "#231F1D",
          }}
        >
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-[4px] text-[#5C544B] hover:text-[#231F1D]"
          >
            Tutup
          </button>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore harus dipakai di dalam StoreProvider");
  }
  return ctx;
}

"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  addToCart,
  clearCart,
  getCartSnapshot,
  getServerCartSnapshot,
  loadCart,
  removeCartItem,
  resetCart,
  subscribeCart,
  updateCartItem,
} from "@/lib/cart-store";
import { useAuth } from "./useAuth";

export function useCart() {
  const snapshot = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      void loadCart();
    } else {
      resetCart();
    }
  }, [user?.id]);

  return {
    ...snapshot,
    add: addToCart,
    update: updateCartItem,
    remove: removeCartItem,
    clear: clearCart,
    refresh: () => loadCart(true),
  };
}

"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@/types/database";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setIsOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (product, quantity = 1) => {
        if (!product.in_stock || product.stock <= 0) return;

        const currentItems = get().items;
        const existingIndex = currentItems.findIndex(
          (item) => item.product.id === product.id
        );

        if (existingIndex > -1) {
          const updated = [...currentItems];
          const newQuantity = Math.min(
            updated[existingIndex].quantity + quantity,
            product.stock
          );
          updated[existingIndex] = {
            ...updated[existingIndex],
            product,
            quantity: newQuantity,
          };
          set({ items: updated });
        } else {
          set({
            items: [
              ...currentItems,
              {
                product,
                quantity: Math.min(quantity, product.stock),
              },
            ],
          });
        }
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.product.id !== productId),
        });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        set({
          items: get().items.map((item) => {
            if (item.product.id !== productId) return item;
            return {
              ...item,
              quantity: Math.min(quantity, item.product.stock),
            };
          }),
        });
      },

      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setIsOpen: (open) => set({ isOpen: open }),
    }),
    {
      name: "adtechgt-cart",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
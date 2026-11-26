'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem, Product } from '@/types/ecommerce';

interface CartStore {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalCents: () => number;
  getTotalItems: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        if (product.stock <= 0) return;

        const currentItems = get().items;
        const existing = currentItems.find((i) => i.id === product.id);

        if (existing) {
          const nextQty = Math.min(existing.quantity + 1, product.stock);
          set({
            items: currentItems.map((i) =>
              i.id === product.id ? { ...i, quantity: nextQty } : i
            ),
          });
        } else {
          set({
            items: [
              ...currentItems,
              {
                id: product.id,
                name: product.name,
                price: product.price,
                image_url: product.image_url,
                quantity: 1,
                maxStock: product.stock,
              },
            ],
          });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((i) => i.id !== id) });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, quantity: Math.min(quantity, i.maxStock) } : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalCents: () =>
        get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),

      getTotalItems: () =>
        get().items.reduce((acc, item) => acc + item.quantity, 0),
    }),
    {
      name: 'ecommerce-cart-storage',
    }
  )
);
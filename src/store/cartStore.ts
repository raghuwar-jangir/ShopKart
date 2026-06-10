import { CartItem, Product } from '@app-types/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type CartType = {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: Product['id']) => void;
  increment: (productId: Product['id']) => void;
  decrement: (productId: Product['id']) => void;
  clearCart: () => void;
  totalCount: () => number;
  totalPrice: () => Product['price'];
};

export const useCartStore = create<CartType>()(
  // wow
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        const existing = get().items.find((item) => item.product.id === product.id);

        if (existing) {
          get().increment(product.id);
        } else {
          set((state) => ({
            items: [...state.items, { product, quantity: 1 }],
          }));
        }
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        }));
      },

      increment: (productId) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.product.id === productId) {
              return {
                ...item,
                quantity: item.quantity + 1,
              };
            } else {
              return item;
            }
          }),
        }));
      },

      decrement: (productId) => {
        const quantityOfItem = get().items.find((i) => i.product.id == productId)?.quantity;
        if (quantityOfItem === 1) {
          get().removeItem(productId);
        } else {
          set((state) => ({
            items: state.items.map((item) => {
              if (item.product.id === productId) {
                return {
                  ...item,
                  quantity: item.quantity - 1,
                };
              } else {
                return item;
              }
            }),
          }));
        }
      },

      clearCart: () => {
        set({
          items: [],
        });
      },

      totalCount: () =>
        get().items.reduce((total, current) => {
          return total + current.quantity;
        }, 0),

      totalPrice: () => get().items.reduce((sum, i) => sum + i.quantity * i.product.price, 0),
    }),
    {
      name: 'shopkart-cart',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

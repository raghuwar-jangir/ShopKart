import { AuthUser } from '@app-types/index';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type AuthStoreType = {
  token: string | null;
  user: AuthUser | null;
  isLoggedIn: boolean;
  setAuth: (token: string, user: AuthUser) => void;
  clearAuth: () => void;
};

export const useAuthStore = create<AuthStoreType>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isLoggedIn: false,

      setAuth: (token, user) => {
        set({
          token,
          user,
          isLoggedIn: true,
        });
      },

      clearAuth: () => {
        set({
          token: null,
          user: null,
          isLoggedIn: false,
        });
      },
    }),
    {
      name: 'shopkart-auth',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

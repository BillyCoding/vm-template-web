import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';

type Session = {
  accessToken: string;
  refreshToken?: string | null;
};

type SessionStore = {
  session: Session | null;
  setSession: (session: Session | null) => void;
  isAuthenticated: () => boolean;
};

const sessionCookieStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      const cookieText = parts.pop()?.split(';').shift();
      return cookieText ? decodeURIComponent(cookieText) : null;
    }
    return null;
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    // Sem data de expiração (Expires/Max-Age) para que o cookie seja de sessão
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax`;
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  },
};

export const useSessionStore = create<SessionStore>()(
  persist(
    (set, get) => ({
      session: null,
      setSession: (session) => set({ session }),
      isAuthenticated: () => !!get().session?.accessToken,
    }),
    {
      name: 'session-storage',
      storage: createJSONStorage(() => sessionCookieStorage),
    },
  ),
);

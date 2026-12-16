'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

type ToastTone = 'success' | 'error' | 'info';
type Toast = { id: number; message: string; tone: ToastTone };

type StoreContextValue = {
  cartCount: number;
  cartSubtotal: number;
  favorites: string[];
  isFavorite: (productId: string) => boolean;
  refreshCart: () => Promise<void>;
  addToCart: (variantId: string, quantity?: number) => Promise<boolean>;
  toggleFavorite: (productId: string) => Promise<void>;
  notify: (message: string, tone?: ToastTone) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const toastId = useRef(0);

  const notify = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3800);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setCartCount(data.count ?? 0);
      setCartSubtotal(data.subtotal ?? 0);
    } catch {
      /* offline — keep last known state */
    }
  }, []);

  const loadFavorites = useCallback(async () => {
    try {
      const res = await fetch('/api/favorites', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setFavorites(Array.isArray(data.ids) ? data.ids : []);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void refreshCart();
    void loadFavorites();
  }, [refreshCart, loadFavorites]);

  const addToCart = useCallback(
    async (variantId: string, quantity = 1) => {
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ variantId, quantity }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          notify(data.error ?? 'افزودن به سبد خرید ممکن نشد.', 'error');
          return false;
        }
        setCartCount(data.count ?? 0);
        setCartSubtotal(data.subtotal ?? 0);
        notify('به سبد خرید اضافه شد.');
        setCartOpen(true);
        return true;
      } catch {
        notify('خطای شبکه. لطفاً دوباره تلاش کنید.', 'error');
        return false;
      }
    },
    [notify],
  );

  const toggleFavorite = useCallback(
    async (productId: string) => {
      try {
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        });
        if (res.status === 401) {
          notify('برای ذخیره در علاقه‌مندی‌ها وارد حساب خود شوید.', 'info');
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          notify(data.error ?? 'عملیات انجام نشد.', 'error');
          return;
        }
        setFavorites(Array.isArray(data.ids) ? data.ids : []);
        notify(data.active ? 'به علاقه‌مندی‌ها اضافه شد.' : 'از علاقه‌مندی‌ها حذف شد.');
      } catch {
        notify('خطای شبکه.', 'error');
      }
    },
    [notify],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cartCount,
      cartSubtotal,
      favorites,
      isFavorite: (id: string) => favorites.includes(id),
      refreshCart,
      addToCart,
      toggleFavorite,
      notify,
      cartOpen,
      setCartOpen,
    }),
    [cartCount, cartSubtotal, favorites, refreshCart, addToCart, toggleFavorite, notify, cartOpen],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[120] flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-2 rounded-2xl border border-white/10 bg-[#252525] px-4 py-3 text-sm text-white shadow-lift animate-fade-up"
            role="status"
          >
            {t.tone === 'success' && <CheckCircle2 className="size-4 shrink-0 text-brand-green" />}
            {t.tone === 'error' && <XCircle className="size-4 shrink-0 text-brand-red" />}
            {t.tone === 'info' && <Info className="size-4 shrink-0 text-brand-gold" />}
            <span className="leading-6">{t.message}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

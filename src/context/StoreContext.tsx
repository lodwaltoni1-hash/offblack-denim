import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  OperationType,
  triggerGoogleSignIn,
  triggerSignOut,
} from '../firebase';
import type {
  CartItem,
  GarmentSize,
  OrderRecord,
  PaymentConfig,
  Product,
  StockAlert,
  WishlistItem,
} from '../types';

export interface ToastMessage {
  id: number;
  text: string;
  isError?: boolean;
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  authBlockedUrl: string | null;
  clearAuthBlocked: () => void;
  products: Product[];
  productsLoading: boolean;
  productsError: string | null;
  cartItems: CartItem[];
  wishlistItems: WishlistItem[];
  stockAlerts: StockAlert[];
  orders: OrderRecord[];
  paymentConfig: PaymentConfig | null;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  sizeGuideOpen: boolean;
  setSizeGuideOpen: (v: boolean) => void;
  route: string;
  navigate: (path: string) => void;
  toasts: ToastMessage[];
  notify: (text: string, isError?: boolean) => void;
  signIn: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  addToCart: (productId: string, size: GarmentSize, quantity: number, openDrawer?: boolean) => Promise<boolean>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeCartItem: (itemId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  createStockAlert: (productId: string, size: GarmentSize, email: string) => Promise<boolean>;
  cartCount: number;
  cartSubtotalInr: number;
  refreshProducts: () => Promise<void>;
  getIdToken: () => Promise<string>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBlockedUrl, setAuthBlockedUrl] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [route, setRoute] = useState<string>(() => window.location.pathname + window.location.search);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, isError = false) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text, isError }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, isError ? 5200 : 3200);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname + window.location.search !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setRoute(normalized);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Load payment config from server
  useEffect(() => {
    fetch('/api/payments/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setPaymentConfig(d))
      .catch(() => {});
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) throw new Error('Unable to load catalog.');
      const data = await res.json();
      setProducts(data.products || []);
      setProductsError(null);
    } catch (err) {
      setProductsError(err instanceof Error ? err.message : 'Catalog load error.');
    } finally {
      setProductsLoading(false);
    }
  }, []);

  // Public products listener (live inventory updates!) with API fallback
  useEffect(() => {
    let settled = false;
    const unsub = onSnapshot(
      collection(db, 'products'),
      (snap) => {
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
            .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
          setProducts(items);
          setProductsError(null);
          setProductsLoading(false);
          settled = true;
        } else if (!settled) {
          refreshProducts();
        }
      },
      () => {
        if (!settled) refreshProducts();
      }
    );
    return () => unsub();
  }, [refreshProducts]);

  // Auth listener + strictly scoped private Firestore listeners
  useEffect(() => {
    let unsubCart: Unsubscribe | null = null;
    let unsubWish: Unsubscribe | null = null;
    let unsubAlerts: Unsubscribe | null = null;
    let unsubOrders: Unsubscribe | null = null;

    const cleanup = () => {
      unsubCart?.();
      unsubWish?.();
      unsubAlerts?.();
      unsubOrders?.();
      unsubCart = null;
      unsubWish = null;
      unsubAlerts = null;
      unsubOrders = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanup();
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setCartItems([]);
        setWishlistItems([]);
        setStockAlerts([]);
        setOrders([]);
        return;
      }

      unsubCart = onSnapshot(
        query(collection(db, 'cartItems'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          setCartItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CartItem, 'id'>) })));
        },
        (err) => {
          console.error('Cart listener error:', err);
          handleFirestoreError(err, OperationType.LIST, 'cartItems');
        }
      );

      unsubWish = onSnapshot(
        query(collection(db, 'wishlistItems'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          setWishlistItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WishlistItem, 'id'>) })));
        },
        (err) => {
          console.error('Wishlist listener error:', err);
          handleFirestoreError(err, OperationType.LIST, 'wishlistItems');
        }
      );

      unsubAlerts = onSnapshot(
        query(collection(db, 'stockAlerts'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          setStockAlerts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StockAlert, 'id'>) })));
        },
        (err) => {
          console.error('Stock alerts listener error:', err);
        }
      );

      unsubOrders = onSnapshot(
        query(collection(db, 'orders'), where('ownerId', '==', nextUser.uid)),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setOrders(list);
        },
        (err) => {
          console.error('Orders listener error:', err);
        }
      );
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, []);

  const signIn = useCallback(async (): Promise<User | null> => {
    try {
      setAuthBlockedUrl(null);
      const signed = await triggerGoogleSignIn();
      if (signed) {
        notify(`Signed in as ${signed.displayName || signed.email}`);
      }
      return signed;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        ['auth/popup-blocked', 'auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/unauthorized-domain'].includes(code) ||
        window.self !== window.top
      ) {
        setAuthBlockedUrl(getStandaloneUrl());
        notify('Sign-in popup was blocked or closed. Use the link shown to open in a browser tab.', true);
      } else {
        notify('Could not complete Google Sign-In right now.', true);
      }
      return null;
    }
  }, [notify]);

  const signOutUser = useCallback(async () => {
    await triggerSignOut();
    notify('Signed out.');
  }, [notify]);

  const ensureUser = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) return auth.currentUser;
    return await signIn();
  }, [signIn]);

  const addToCart = useCallback(
    async (productId: string, size: GarmentSize, quantity: number, openDrawer = true) => {
      const product = products.find((p) => p.id === productId);
      if (!product) {
        notify('Garment unavailable.', true);
        return false;
      }
      const stock = Number(product.sizes?.[size] || 0);
      if (stock <= 0) {
        notify(`Size ${size} is currently out of stock.`, true);
        return false;
      }

      const activeUser = await ensureUser();
      if (!activeUser) return false;

      const itemId = `${activeUser.uid}_${productId}_${size}`;
      const existing = cartItems.find((c) => c.id === itemId);
      const nextQty = Math.min(10, stock, (existing?.quantity || 0) + quantity);

      try {
        if (existing) {
          await updateDoc(doc(db, 'cartItems', itemId), {
            quantity: nextQty,
          });
        } else {
          await setDoc(doc(db, 'cartItems', itemId), {
            ownerId: activeUser.uid,
            productId,
            size,
            quantity: nextQty,
            addedAt: new Date().toISOString(),
          });
        }
        notify(`Added ${product.name} (${size}) to bag.`);
        if (openDrawer) setCartOpen(true);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `cartItems/${itemId}`);
      }
    },
    [cartItems, ensureUser, notify, products]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      const item = cartItems.find((c) => c.id === itemId);
      if (!item || !auth.currentUser) return;
      const product = products.find((p) => p.id === item.productId);
      const maxStock = Number(product?.sizes?.[item.size] ?? 10);
      if (quantity <= 0) {
        try {
          await deleteDoc(doc(db, 'cartItems', itemId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `cartItems/${itemId}`);
        }
        return;
      }
      const clamped = Math.min(10, Math.max(1, Math.min(maxStock, quantity)));
      try {
        await updateDoc(doc(db, 'cartItems', itemId), { quantity: clamped });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `cartItems/${itemId}`);
      }
    },
    [cartItems, products]
  );

  const removeCartItem = useCallback(async (itemId: string) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, 'cartItems', itemId));
      notify('Removed from bag.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cartItems/${itemId}`);
    }
  }, [notify]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const activeUser = await ensureUser();
      if (!activeUser) return;
      const itemId = `${activeUser.uid}_${productId}`;
      const exists = wishlistItems.some((w) => w.productId === productId);
      try {
        if (exists) {
          await deleteDoc(doc(db, 'wishlistItems', itemId));
          notify('Removed from saved pieces.');
        } else {
          await setDoc(doc(db, 'wishlistItems', itemId), {
            ownerId: activeUser.uid,
            productId,
            addedAt: new Date().toISOString(),
          });
          notify('Saved to wishlist.');
        }
      } catch (err) {
        handleFirestoreError(err, exists ? OperationType.DELETE : OperationType.CREATE, `wishlistItems/${itemId}`);
      }
    },
    [ensureUser, notify, wishlistItems]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistItems.some((w) => w.productId === productId),
    [wishlistItems]
  );

  const createStockAlert = useCallback(
    async (productId: string, size: GarmentSize, email: string) => {
      const activeUser = await ensureUser();
      if (!activeUser) return false;
      const cleanedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanedEmail)) {
        notify('Enter a valid email address for restock alerts.', true);
        return false;
      }
      const alertId = `${activeUser.uid}_${productId}_${size}`;
      const existingAlert = stockAlerts.find((a) => a.id === alertId);
      try {
        if (existingAlert) {
          await updateDoc(doc(db, 'stockAlerts', alertId), { email: cleanedEmail });
        } else {
          await setDoc(doc(db, 'stockAlerts', alertId), {
            ownerId: activeUser.uid,
            productId,
            size,
            email: cleanedEmail,
            createdAt: new Date().toISOString(),
          });
        }
        notify(`Restock alert saved for size ${size}.`);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `stockAlerts/${alertId}`);
      }
    },
    [ensureUser, notify, stockAlerts]
  );

  const getIdToken = useCallback(async () => {
    const active = await ensureUser();
    if (!active) throw new Error('Please sign in with Google to continue.');
    return await active.getIdToken();
  }, [ensureUser]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartSubtotalInr = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const prod = products.find((p) => p.id === item.productId);
      return sum + (prod ? prod.priceInr * item.quantity : 0);
    }, 0);
  }, [cartItems, products]);

  const value: StoreContextValue = {
    user,
    authReady,
    authBlockedUrl,
    clearAuthBlocked: () => setAuthBlockedUrl(null),
    products,
    productsLoading,
    productsError,
    cartItems,
    wishlistItems,
    stockAlerts,
    orders,
    paymentConfig,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    sizeGuideOpen,
    setSizeGuideOpen,
    route,
    navigate,
    toasts,
    notify,
    signIn,
    signOutUser,
    addToCart,
    updateCartQuantity,
    removeCartItem,
    toggleWishlist,
    isWishlisted,
    createStockAlert,
    cartCount,
    cartSubtotalInr,
    refreshProducts,
    getIdToken,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider.');
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_KEY = 'bn_cart';
const CartContext = createContext(null);

function readCart() {
  try {
    const items = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(items) ? items.filter((i) => i && i.key && i.productId && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

/** Same key format as the Laravel cart: productId-size-color */
export function cartKey(productId, size, color) {
  return [productId, size && String(size).toLowerCase(), color && String(color).toLowerCase()].filter(Boolean).join('-');
}

/**
 * The cart lives in the browser (localStorage). Prices stored here are only for display:
 * the server re-prices every line from the database on the cart, checkout and order requests.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  // Keep several open tabs in sync
  useEffect(() => {
    const onStorage = (e) => e.key === CART_KEY && setItems(readCart());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addItem = useCallback((item) => {
    const key = cartKey(item.productId, item.size, item.color);
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(1000, i.quantity + item.quantity) } : i));
      }
      return [...prev, { ...item, key }];
    });
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    const q = Math.max(1, Math.min(1000, Math.floor(Number(quantity)) || 1));
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: q } : i)));
  }, []);

  const removeItem = useCallback((key) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const removeKeys = useCallback((keys) => setItems((prev) => prev.filter((i) => !keys.includes(i.key))), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      removeKeys,
      clear,
      /** Payload sent to the server for pricing / ordering. */
      toRequest: () => items.map(({ key, productId, quantity, size, color }) => ({ key, productId, quantity, size, color })),
    }),
    [items, addItem, updateQuantity, removeItem, removeKeys, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);

import { useEffect, useState } from 'react';
import api from './api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

/**
 * Asks the server to price the current cart (real prices, stock, sizes and shipping).
 * Lines that can no longer be bought are removed from the cart with a message.
 */
export default function useCartQuote() {
  const cart = useCart();
  const toast = useToast();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const signature = cart.items.map((i) => `${i.key}:${i.quantity}`).join(',');

  useEffect(() => {
    if (!cart.items.length) {
      setQuote({ items: [], invalid: [], subtotal: 0, shipping: 0, total: 0 });
      return undefined;
    }
    let active = true;
    api
      .post('/shop/cart/quote', { items: cart.toRequest() })
      .then((res) => {
        if (!active) return;
        setError(null);
        if (res.data.invalid.length) {
          res.data.invalid.forEach((i) => toast.warning(`${i.reason} It was removed from your cart.`));
          cart.removeKeys(res.data.invalid.map((i) => i.key));
        }
        setQuote(res.data);
      })
      .catch(() => active && setError('Could not load your cart. Please refresh the page.'));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return { quote, error };
}

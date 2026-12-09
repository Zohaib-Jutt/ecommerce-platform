import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

const ShopDataContext = createContext(null);
const EMPTY = { categories: [], pageBanner: null, newsletterBanner: null };

/** Header menu categories and global banners, loaded once for the whole storefront. */
export function ShopDataProvider({ children }) {
  const [data, setData] = useState(EMPTY);

  const refresh = useCallback(() => {
    api
      .get('/shop/layout')
      .then((res) => setData(res.data))
      .catch(() => setData(EMPTY));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <ShopDataContext.Provider value={{ ...data, refresh }}>{children}</ShopDataContext.Provider>;
}

export const useShopData = () => useContext(ShopDataContext);

import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStylesheets, useTitle } from '../../lib/assets';
import Header from './Header';
import MobileMenu from './MobileMenu';
import Newsletter from './Newsletter';
import Footer from './Footer';
import ChatWidget from './ChatWidget';

const BASE_CSS = [
  '/frontend/styles/bootstrap4/bootstrap.min.css',
  '/frontend/plugins/font-awesome-4.7.0/css/font-awesome.min.css',
];

/** Stylesheets of each storefront page in the original template. */
export const PAGE_CSS = {
  home: [
    '/frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.css',
    '/frontend/plugins/OwlCarousel2-2.2.1/owl.theme.default.css',
    '/frontend/plugins/OwlCarousel2-2.2.1/animate.css',
    '/frontend/styles/main_styles.css',
    '/frontend/styles/responsive.css',
  ],
  categories: ['/frontend/styles/categories.css', '/frontend/styles/categories_responsive.css'],
  product: [
    '/frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.css',
    '/frontend/plugins/OwlCarousel2-2.2.1/owl.theme.default.css',
    '/frontend/styles/product.css',
    '/frontend/styles/product_responsive.css',
  ],
  cart: ['/frontend/styles/cart.css', '/frontend/styles/cart_responsive.css'],
  checkout: ['/frontend/styles/checkout.css', '/frontend/styles/checkout_responsive.css'],
  contact: ['/frontend/styles/contact.css', '/frontend/styles/contact_responsive.css'],
};

/**
 * Storefront page shell: header, mobile menu, page content, newsletter and footer,
 * rendered once the page's own template stylesheets have loaded.
 */
export default function ShopLayout({ page, title, children }) {
  const ready = useStylesheets([...BASE_CSS, ...PAGE_CSS[page]]);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useTitle(title);

  // Close the mobile menu when navigating
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  // Like the template: clicking anywhere outside the menu closes it
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClick = (e) => {
      if (!e.target.closest('.menu') && !e.target.closest('.burger_container')) setMenuOpen(false);
    };
    const timer = setTimeout(() => document.addEventListener('click', onClick));
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', onClick);
    };
  }, [menuOpen]);

  if (!ready) {
    return (
      <div className="page-loading">
        <div className="page-loading-spinner" />
      </div>
    );
  }

  return (
    <div className="super_container">
      <Header onBurger={() => setMenuOpen((o) => !o)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      {children}
      <Newsletter />
      <Footer />
      <ChatWidget />
    </div>
  );
}

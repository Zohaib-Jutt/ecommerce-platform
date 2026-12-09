import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ShopDataProvider } from './context/ShopDataContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/shop/Home';
import Shop from './pages/shop/Shop';
import ProductPage from './pages/shop/Product';
import Cart from './pages/shop/Cart';
import Checkout from './pages/shop/Checkout';
import CheckoutSuccess from './pages/shop/CheckoutSuccess';
import Contact from './pages/shop/Contact';
import NotFound from './pages/shop/NotFound';

// The admin panel is loaded only when an admin page is opened.
const Login = lazy(() => import('./pages/admin/Login'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const CategoriesList = lazy(() => import('./pages/admin/CategoriesList'));
const CategoryForm = lazy(() => import('./pages/admin/CategoryForm'));
const SubcategoriesList = lazy(() => import('./pages/admin/SubcategoriesList'));
const SubcategoryForm = lazy(() => import('./pages/admin/SubcategoryForm'));
const ProductsList = lazy(() => import('./pages/admin/ProductsList'));
const ProductForm = lazy(() => import('./pages/admin/ProductForm'));
const GalleriesList = lazy(() => import('./pages/admin/GalleriesList'));
const GalleryForm = lazy(() => import('./pages/admin/GalleryForm'));
const Feedbacks = lazy(() => import('./pages/admin/Feedbacks'));
const Subscribers = lazy(() => import('./pages/admin/Subscribers'));
const Contacts = lazy(() => import('./pages/admin/Contacts'));
const OrdersList = lazy(() => import('./pages/admin/OrdersList'));
const OrderShow = lazy(() => import('./pages/admin/OrderShow'));
const Settings = lazy(() => import('./pages/admin/Settings'));
const ContentSettings = lazy(() => import('./pages/admin/ContentSettings'));

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

const Loading = () => (
  <div className="page-loading">
    <div className="page-loading-spinner" />
  </div>
);

function ShopRoot() {
  return (
    <ShopDataProvider>
      <Outlet />
    </ShopDataProvider>
  );
}

function AdminRoot() {
  return (
    <AuthProvider>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <ScrollToTop />
        <Routes>
          <Route element={<ShopRoot />}>
            <Route path="/" element={<Home />} />
            <Route path="/categories" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/checkout/success" element={<CheckoutSuccess />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin" element={<AdminRoot />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="login" element={<Login />} />
            <Route element={<AdminLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="categories" element={<CategoriesList />} />
              <Route path="categories/create" element={<CategoryForm />} />
              <Route path="categories/:id/edit" element={<CategoryForm />} />
              <Route path="subcategories" element={<SubcategoriesList />} />
              <Route path="subcategories/create" element={<SubcategoryForm />} />
              <Route path="subcategories/:id/edit" element={<SubcategoryForm />} />
              <Route path="products" element={<ProductsList />} />
              <Route path="products/create" element={<ProductForm />} />
              <Route path="products/:id/edit" element={<ProductForm />} />
              <Route path="galleries" element={<GalleriesList />} />
              <Route path="galleries/create" element={<GalleryForm />} />
              <Route path="galleries/:id/edit" element={<GalleryForm />} />
              <Route path="feedbacks" element={<Feedbacks />} />
              <Route path="subscribers" element={<Subscribers />} />
              <Route path="contacts" element={<Contacts />} />
              <Route path="orders" element={<OrdersList />} />
              <Route path="orders/:id" element={<OrderShow />} />
              <Route path="settings" element={<Settings />} />
              <Route path="content-settings" element={<ContentSettings />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Route>
        </Routes>
      </CartProvider>
    </ToastProvider>
  );
}

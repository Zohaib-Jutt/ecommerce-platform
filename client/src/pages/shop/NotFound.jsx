import { Link } from 'react-router-dom';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';

export default function NotFound() {
  return (
    <ShopLayout page="contact" title="Page Not Found - BN Traders">
      <PageBanner title="Page Not Found" crumbs={[{ label: 'Home', to: '/' }, { label: '404' }]} />
      <div className="contact" style={{ padding: '100px 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: 72, fontWeight: 700, color: '#1a1a1a' }}>404</h2>
          <p style={{ fontSize: 18, color: '#767676', margin: '20px 0 40px' }}>
            Sorry, the page you are looking for does not exist or has been moved.
          </p>
          <Link
            to="/"
            style={{ display: 'inline-block', background: '#1a1a1a', color: '#fff', padding: '15px 40px', textTransform: 'uppercase', fontWeight: 700 }}
          >
            Back to Home
          </Link>
        </div>
      </div>
    </ShopLayout>
  );
}

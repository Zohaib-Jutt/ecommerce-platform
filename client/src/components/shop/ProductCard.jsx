import { Link } from 'react-router-dom';
import { money, uploadUrl } from '../../lib/format';
import Stars from './Stars';

/** Product tile used on the home page and the shop grid (same markup as the template). */
export default function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
      <div className="product_image" style={{ position: 'relative' }}>
        {product.isOnSale && (
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              background: '#ff4d4d',
              color: 'white',
              padding: '4px 10px',
              fontWeight: 'bold',
              borderRadius: 3,
              zIndex: 10,
              fontSize: 12,
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            }}
          >
            -{product.salePercentage}%
          </div>
        )}
        <img
          src={uploadUrl(product.image) || '/frontend/images/product_1.jpg'}
          alt={product.name}
          style={{ width: '100%', height: 350, objectFit: 'cover' }}
          loading="lazy"
        />
      </div>
      {product.rating ? <Stars value={product.rating} /> : null}
      <div className="product_content clearfix">
        <div className="product_info">
          <div className="product_name">{product.name}</div>
          <div className="product_price">
            {money(product.salePrice)}
            {product.isOnSale && (
              <del style={{ color: '#999', fontSize: '0.8em', marginLeft: 8 }}>{money(product.price)}</del>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { money, uploadUrl } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import useCartQuote from '../../lib/useCartQuote';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';

const CART_CSS = `
.bn-qty { display: inline-flex; align-items: center; border: 1px solid #ddd; border-radius: 3px; overflow: hidden; height: 34px; }
.bn-qty button { background: #f9f9f9; border: none; width: 30px; height: 100%; cursor: pointer; color: #555; font-size: 16px; }
.bn-qty button:hover { background: #eee; }
.bn-qty span { min-width: 36px; text-align: center; font-size: 15px; font-weight: 600; }
.continue-btn { background: transparent; border: 2px solid #ccc; color: #1a1a1a; height: 55px; font-weight: 600; text-transform: uppercase; cursor: pointer; }
.continue-btn:hover { background: #ccc; }
`;

export default function Cart() {
  const cart = useCart();
  const { quote, error } = useCartQuote();
  const navigate = useNavigate();

  const remove = (key) => {
    if (window.confirm('Remove this item?')) cart.removeItem(key);
  };

  const lines = quote?.items || [];
  const hasItems = cart.items.length > 0;

  return (
    <ShopLayout page="cart" title="BN Traders - Cart">
      <style>{CART_CSS}</style>
      <PageBanner title="Shopping Cart" crumbs={[{ label: 'Home', to: '/' }, { label: 'Shopping Cart' }]} />

      <div className="cart_container">
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="cart_title">your shopping cart</div>
            </div>
          </div>
          <div className="row">
            <div className="col">
              <div className="cart_bar d-flex flex-row align-items-center justify-content-start">
                <div className="cart_bar_title_name">Product</div>
                <div className="cart_bar_title_content ml-auto">
                  <div className="cart_bar_title_content_inner d-flex flex-row align-items-center justify-content-end">
                    <div className="cart_bar_title_price">Price</div>
                    <div className="cart_bar_title_quantity">Quantity</div>
                    <div className="cart_bar_title_total">Total</div>
                    <div className="cart_bar_title_button" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row" id="cart-wrapper">
            <div className="col">
              <div className="cart_products">
                {error && <div className="alert alert-danger mt-4 text-center">{error}</div>}
                {!hasItems ? (
                  <div className="alert alert-info mt-4 text-center">
                    Your cart is completely empty.{' '}
                    <Link to="/categories" style={{ color: '#a58e7b', fontWeight: 'bold' }}>
                      Start shopping!
                    </Link>
                  </div>
                ) : !quote ? (
                  <div style={{ padding: 40, textAlign: 'center' }}>
                    <div className="page-loading-spinner" style={{ margin: '0 auto' }} />
                  </div>
                ) : (
                  <ul>
                    {lines.map((item) => (
                      <li
                        key={item.key}
                        className="cart_product d-flex flex-md-row flex-column align-items-md-center align-items-start justify-content-start"
                      >
                        <div className="cart_product_image">
                          <img
                            src={uploadUrl(item.image) || '/frontend/images/product_1.jpg'}
                            alt={item.name}
                            style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                          />
                        </div>
                        <div className="cart_product_name">
                          <Link to={`/product/${item.slug}`}>{item.name}</Link>
                          {item.size && (
                            <>
                              <br />
                              <small style={{ color: '#a58e7b' }}>Size: {item.size}</small>
                            </>
                          )}
                          {item.color && (
                            <>
                              <br />
                              <small style={{ color: '#a58e7b' }}>Color: {item.color}</small>
                            </>
                          )}
                        </div>
                        <div className="cart_product_info ml-auto">
                          <div className="cart_product_info_inner d-flex flex-row align-items-center justify-content-md-end justify-content-start">
                            <div className="cart_product_price">
                              {money(item.price)}
                              {item.isOnSale && (
                                <>
                                  <br />
                                  <del style={{ color: '#999', fontSize: '0.85em' }}>{money(item.originalPrice)}</del>{' '}
                                  <span style={{ color: '#ff4d4d', fontSize: '0.8em', fontWeight: 'bold' }}>-{item.salePercentage}%</span>
                                </>
                              )}
                            </div>
                            <div className="product_quantity_container">
                              <div className="bn-qty">
                                <button
                                  type="button"
                                  onClick={() => cart.updateQuantity(item.key, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                  aria-label="Decrease quantity"
                                >
                                  −
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => cart.updateQuantity(item.key, item.quantity + 1)}
                                  aria-label="Increase quantity"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                            <div className="cart_product_total">{money(item.lineTotal)}</div>
                            <div className="cart_product_button">
                              <button type="button" className="cart_product_remove" onClick={() => remove(item.key)} aria-label="Remove">
                                <img src="/frontend/images/trash.png" alt="Remove" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {hasItems && quote && lines.length > 0 && (
            <div className="row cart_extra" id="cart-summary">
              <div className="col-lg-5 offset-lg-7">
                <div className="cart_total">
                  <div className="cart_title">cart total</div>
                  <ul>
                    <li className="d-flex flex-row align-items-center justify-content-start">
                      <div className="cart_total_title">Subtotal</div>
                      <div className="cart_total_price ml-auto">{money(quote.subtotal)}</div>
                    </li>
                    <li className="d-flex flex-row align-items-center justify-content-start">
                      <div className="cart_total_title">Shipping</div>
                      <div className="cart_total_price ml-auto">{money(quote.shipping)}</div>
                    </li>
                    <li className="d-flex flex-row align-items-center justify-content-start">
                      <div className="cart_total_title">Total</div>
                      <div className="cart_total_price ml-auto">{money(quote.total)}</div>
                    </li>
                  </ul>
                  <button type="button" className="cart_total_button mb-3" onClick={() => navigate('/checkout')}>
                    proceed to checkout
                  </button>
                  <button type="button" className="button_update cart_button_2 w-100 continue-btn" onClick={() => navigate('/categories')}>
                    continue shopping
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ShopLayout>
  );
}

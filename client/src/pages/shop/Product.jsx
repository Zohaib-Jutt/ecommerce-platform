import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import api, { errorMessage } from '../../lib/api';
import { money, uploadUrl, formatDate } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';
import Stars from '../../components/shop/Stars';
import Lightbox from '../../components/shop/Lightbox';
import NotFound from './NotFound';

const PRODUCT_CSS = `
input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
input[name="product_color"]:checked + label { border-color: #333 !important; transform: scale(1.1); box-shadow: 0 0 5px rgba(0,0,0,0.3); }
.qty-btn { background: #f9f9f9; border: none; padding: 0 15px; height: 100%; font-size: 18px; cursor: pointer; color: #555; transition: background 0.2s; outline: none; }
.qty-btn:hover { background: #eee; }
.bn-thumbs { display: flex; gap: 15px; overflow-x: auto; padding-bottom: 6px; }
.bn-thumbs .product_image_thumbnail { flex: 0 0 auto; cursor: pointer; margin-right: 0; }
.bn-thumbs .product_image_thumbnail.active { outline: 2px solid #a58e7b; outline-offset: 2px; }
.bn-related { text-decoration: none; color: inherit; display: block; border: 1px solid #eee; padding: 15px; border-radius: 4px; transition: all 0.3s ease; text-align: center; }
.bn-related:hover { box-shadow: 0 5px 20px rgba(0,0,0,0.05); border-color: #ddd; text-decoration: none; color: inherit; }
.go-to-cart { background: #333; color: white !important; display: inline-block; width: 100%; text-align: center; line-height: 52px; font-weight: 600; border-radius: 3px; transition: background 0.3s ease; }
.go-to-cart:hover { background: #111; }
.interactive-stars i { margin-right: 3px; }
`;

const avatarFor = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

function ReviewForm({ productId, onSubmitted }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setStatus({ type: 'danger', message: 'Please choose a star rating.' });
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const res = await api.post(`/shop/products/${productId}/feedback`, { ...form, rating });
      setStatus({ type: 'success', message: res.data.message });
      setForm({ name: '', email: '', message: '' });
      setRating(0);
      onSubmitted();
    } catch (err) {
      setStatus({ type: 'danger', message: errorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  const shown = hover || rating;

  return (
    <form onSubmit={submit} id="review_form" className="review_form">
      {status && <div className={`alert alert-${status.type}`}>{status.message}</div>}
      <div className="d-flex flex-md-row flex-column align-items-start justify-content-between">
        <input type="text" className="review_form_input" placeholder="Name" required value={form.name} onChange={set('name')} style={{ width: '48%' }} />
        <input type="email" className="review_form_input" placeholder="E-mail" required value={form.email} onChange={set('email')} style={{ width: '48%' }} />
      </div>
      <div className="mt-3 mb-3">
        <label style={{ display: 'block', marginBottom: 10 }}>Your Rating:</label>
        <div className="interactive-stars" style={{ fontSize: 24, cursor: 'pointer', color: '#ccc' }} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((v) => (
            <i
              key={v}
              className={`fa ${v <= shown ? 'fa-star' : 'fa-star-o'}`}
              style={{ color: v <= shown ? '#FFD700' : '#ccc' }}
              onMouseEnter={() => setHover(v)}
              onClick={() => setRating(v)}
              role="button"
              aria-label={`${v} star${v > 1 ? 's' : ''}`}
            />
          ))}
        </div>
      </div>
      <textarea className="review_form_text" placeholder="Message" required value={form.message} onChange={set('message')} />
      <button type="submit" className="review_form_button" disabled={sending}>
        {sending ? 'sending...' : 'leave a review'}
      </button>
    </form>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [missing, setMissing] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [adding, setAdding] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const cart = useCart();
  const toast = useToast();

  const load = useCallback(() => {
    return api
      .get(`/shop/products/${slug}`)
      .then((res) => {
        setData(res.data);
        setMissing(false);
        setLoadError(false);
        return res.data;
      })
      .catch((err) => {
        if (err.response?.status === 404) setMissing(true);
        else setLoadError(true);
      });
  }, [slug]);

  useEffect(() => {
    setData(null);
    setImageIndex(0);
    setQuantity(1);
    load().then((d) => {
      if (!d) return;
      setSize(d.product.hasSizes && d.product.sizes.length ? d.product.sizes[0].size : null);
      setColor(d.product.hasColors && d.product.colors.length ? d.product.colors[0].name : null);
    });
  }, [load]);

  const product = data?.product;
  const images = useMemo(
    () => (product?.images?.length ? product.images.map((i) => uploadUrl(i.path)) : ['/frontend/images/product_image_1.jpg']),
    [product],
  );
  const description = useMemo(() => DOMPurify.sanitize(product?.description || ''), [product]);

  if (missing) return <NotFound />;

  const addToCart = (e) => {
    e.preventDefault();
    if (!product || adding) return;
    setAdding(true);
    const qty = Number(quantity) >= 1 ? Math.floor(Number(quantity)) : 1;
    setQuantity(qty);
    cart.addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0]?.path || null,
      price: product.salePrice,
      originalPrice: product.price,
      isOnSale: Boolean(product.isOnSale && product.salePercentage),
      salePercentage: product.salePercentage,
      quantity: qty,
      size,
      color,
    });
    toast.success('Product added to cart successfully!');
    setTimeout(() => setAdding(false), 300);
  };

  const sub = product?.subcategory;
  const cat = sub?.category;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/categories' }];
  if (cat) crumbs.push({ label: cat.name, to: `/categories?category=${cat.slug}` }, { label: sub.name, to: `/categories?category=${sub.slug}` });
  if (product) crumbs.push({ label: product.name });

  return (
    <ShopLayout page="product" title={product ? `${product.name} - BN Traders` : 'BN Traders'}>
      <style>{PRODUCT_CSS}</style>
      <PageBanner title={product?.name || ''} crumbs={crumbs} />

      <div className="product">
        <div className="container">
          {!product ? (
            <div style={{ padding: 80, textAlign: 'center' }}>
              {loadError ? (
                <>
                  <p>Could not load this product. Please check your connection.</p>
                  <button type="button" className="btn btn-dark mt-2" onClick={() => { setLoadError(false); load(); }}>
                    Try again
                  </button>
                </>
              ) : (
                <div className="page-loading-spinner" style={{ margin: '0 auto' }} />
              )}
            </div>
          ) : (
            <>
              <div className="row">
                <div className="col">
                  <div className="current_page">
                    <ul>
                      {crumbs.slice(1).map((c) => (
                        <li key={c.label}>{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="row product_row">
                {/* Images */}
                <div className="col-lg-5">
                  <div className="product_image">
                    <div className="product_image_large" style={{ position: 'relative' }}>
                      {product.isOnSale && product.salePercentage && (
                        <div
                          style={{
                            position: 'absolute', top: 15, right: 15, background: '#ff4d4d', color: 'white', padding: '6px 15px',
                            fontWeight: 'bold', borderRadius: 3, zIndex: 10, fontSize: 16, boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                          }}
                        >
                          -{product.salePercentage}% OFF
                        </div>
                      )}
                      <img
                        id="main_product_image"
                        src={images[imageIndex]}
                        alt={product.name}
                        onClick={() => setLightbox(imageIndex)}
                        style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', objectPosition: 'top center', cursor: 'zoom-in' }}
                      />
                    </div>
                    {images.length > 1 && (
                      <div className="product_image_thumbnails bn-thumbs">
                        {images.map((src, i) => (
                          <div
                            key={src}
                            className={`product_image_thumbnail${i === imageIndex ? ' active' : ''}`}
                            style={{ backgroundImage: `url(${src})` }}
                            onClick={() => setImageIndex(i)}
                            role="button"
                            aria-label={`Show image ${i + 1}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="col-lg-7">
                  <div className="product_content">
                    <div className="product_name">{product.name}</div>
                    <div className="product_price">
                      {money(product.salePrice)}
                      {product.isOnSale && product.salePercentage && (
                        <del style={{ color: '#999', fontSize: '0.7em', marginLeft: 10 }}>{money(product.price)}</del>
                      )}
                    </div>
                    {product.rating ? <Stars value={product.rating} /> : null}

                    <div className="in_stock_container">
                      {product.inStock ? (
                        <>
                          <div className="in_stock in_stock_true" />
                          <span>in stock</span>
                        </>
                      ) : (
                        <>
                          <div className="in_stock in_stock_true" style={{ backgroundColor: '#ff4d4d' }} />
                          <span style={{ color: '#ff4d4d' }}>out of stock</span>
                        </>
                      )}
                    </div>

                    <div className="product_text" dangerouslySetInnerHTML={{ __html: description }} />

                    <div className="product_quantity_container" style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
                      <span style={{ marginRight: 20, fontWeight: 500 }}>Quantity</span>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: 4, overflow: 'hidden', height: 40 }}>
                        <button type="button" className="qty-btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                          −
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value === '' ? '' : Math.min(1000, parseInt(e.target.value, 10) || 1))}
                          onBlur={() => setQuantity((q) => (Number(q) >= 1 ? Number(q) : 1))}
                          aria-label="Quantity"
                          style={{
                            width: 50, textAlign: 'center', border: 'none', borderLeft: '1px solid #ddd', borderRight: '1px solid #ddd',
                            padding: 0, margin: 0, fontSize: 15, fontWeight: 500, height: '100%', outline: 'none', MozAppearance: 'textfield',
                          }}
                        />
                        <button type="button" className="qty-btn" onClick={() => setQuantity((q) => Math.min(1000, (Number(q) || 0) + 1))} aria-label="Increase quantity">
                          +
                        </button>
                      </div>
                    </div>

                    {product.hasSizes && product.sizes.length > 0 && (
                      <div className="product_size_container">
                        <span>Size</span>
                        <div className="product_size">
                          <ul className="d-flex flex-row align-items-start justify-content-start">
                            {product.sizes.map((s, i) => (
                              <li key={s.id || s.size}>
                                <input
                                  type="radio"
                                  id={`radio_${i}`}
                                  name="product_radio"
                                  className={`regular_radio radio_${i}`}
                                  checked={size === s.size}
                                  onChange={() => setSize(s.size)}
                                  value={s.size}
                                />
                                <label htmlFor={`radio_${i}`} title={s.details || ''}>
                                  {s.size}
                                </label>
                              </li>
                            ))}
                          </ul>
                        </div>
                        {product.sizes.some((s) => s.details) && (
                          <div className="size_guide_table" style={{ marginTop: 25, marginBottom: 15 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                              <thead>
                                <tr style={{ borderBottom: '2px solid #333' }}>
                                  <th style={{ padding: '8px 0', textAlign: 'left', color: '#111', width: '30%', fontWeight: 600 }}>Size</th>
                                  <th style={{ padding: '8px 0', textAlign: 'left', color: '#111', fontWeight: 600 }}>Measurements / Details</th>
                                </tr>
                              </thead>
                              <tbody>
                                {product.sizes
                                  .filter((s) => s.details)
                                  .map((s) => (
                                    <tr key={s.size} style={{ borderBottom: '1px solid #eee' }}>
                                      <td style={{ padding: '12px 0', fontWeight: 600, color: '#a58e7b' }}>{s.size}</td>
                                      <td style={{ padding: '12px 0', color: '#555' }}>{s.details}</td>
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}

                    {product.hasColors && product.colors.length > 0 && (
                      <div className="product_size_container" style={{ marginTop: 15 }}>
                        <span>Color{color ? `: ${color}` : ''}</span>
                        <div className="product_color">
                          <ul className="d-flex flex-row align-items-start justify-content-start" style={{ gap: 10, marginTop: 10 }}>
                            {product.colors.map((c, i) => (
                              <li key={c.id || c.name}>
                                <input
                                  type="radio"
                                  id={`color_radio_${i}`}
                                  name="product_color"
                                  className={`regular_radio color_radio_${i}`}
                                  checked={color === c.name}
                                  onChange={() => setColor(c.name)}
                                  value={c.name}
                                  style={{ display: 'none' }}
                                />
                                <label
                                  htmlFor={`color_radio_${i}`}
                                  title={c.name}
                                  style={{
                                    display: 'inline-block', width: 30, height: 30, borderRadius: '50%', backgroundColor: c.colorCode || '#ccc',
                                    cursor: 'pointer', border: '2px solid transparent', transition: 'all 0.2s',
                                  }}
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {product.inStock ? (
                      <div className="button cart_button">
                        <a href="#" id="add_to_cart_btn" onClick={addToCart}>
                          {adding ? 'adding...' : 'add to cart'}
                        </a>
                      </div>
                    ) : (
                      <div className="button cart_button" style={{ background: '#999', pointerEvents: 'none' }}>
                        <a href="#" style={{ color: 'white' }} onClick={(e) => e.preventDefault()}>
                          out of stock
                        </a>
                      </div>
                    )}

                    {cart.count > 0 && (
                      <div style={{ marginTop: 15 }}>
                        <Link to="/cart" className="button cart_button go-to-cart">
                          Go to Cart
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Reviews */}
              <div className="row">
                <div className="col">
                  <div className="reviews">
                    <div className="reviews_title">reviews</div>
                    <div className="reviews_container">
                      <ul>
                        {data.feedbacks.length === 0 && (
                          <li>
                            <p>No reviews yet. Be the first to review this product!</p>
                          </li>
                        )}
                        {data.feedbacks.map((f) => (
                          <li className="review clearfix" key={f.id}>
                            <div className="review_image">
                              <img
                                src={avatarFor(f.name)}
                                onError={(e) => {
                                  e.currentTarget.src = '/frontend/images/avatar.svg';
                                }}
                                alt=""
                                style={{ borderRadius: '50%', width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                            </div>
                            <div className="review_content">
                              <div className="review_name">
                                <a href="#" onClick={(e) => e.preventDefault()}>
                                  {f.name}
                                </a>
                              </div>
                              <div className="review_date">{formatDate(f.createdAt)}</div>
                              <Stars value={f.rating} className="review_rating" />
                              <div className="review_text">
                                <p>{f.message}</p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Leave a review */}
              <div className="row">
                <div className="col">
                  <div className="review_form_container">
                    <div className="review_form_title">leave a review</div>
                    <div className="review_form_content">
                      <ReviewForm productId={product.id} onSubmitted={load} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Related products */}
              {data.relatedProducts.length > 0 && (
                <div className="row" style={{ marginTop: 60 }}>
                  <div className="col">
                    <div className="reviews_title">Related Products</div>
                    <div className="row mt-4">
                      {data.relatedProducts.map((r) => (
                        <div className="col-md-4" key={r.id}>
                          <Link to={`/product/${r.slug}`} className="bn-related">
                            <img
                              src={uploadUrl(r.image) || '/frontend/images/product_1.jpg'}
                              alt={r.name}
                              style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover' }}
                            />
                            <div className="mt-3">
                              <h6 style={{ margin: 0, fontWeight: 500, fontSize: 15 }}>{r.name}</h6>
                              <div style={{ color: '#a58e7b', fontWeight: 'bold', marginTop: 5 }}>{money(r.salePrice)}</div>
                            </div>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {lightbox !== null && <Lightbox images={images} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />}
    </ShopLayout>
  );
}

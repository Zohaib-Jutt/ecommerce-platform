import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { uploadUrl } from '../../lib/format';
import ShopLayout from '../../components/shop/ShopLayout';
import ProductCard from '../../components/shop/ProductCard';
import OwlCarousel from '../../components/shop/OwlCarousel';
import Lightbox from '../../components/shop/Lightbox';

const HOME_CSS = `
.subcat-circle-card { display: block; text-align: center; text-decoration: none; color: inherit; transition: transform 0.3s ease; }
.subcat-circle-card:hover { transform: translateY(-5px); }
.subcat-circle-img-wrapper { width: 150px; height: 150px; border-radius: 50%; overflow: hidden; margin: 0 auto 15px;
  border: 3px solid #f8f9fa; box-shadow: 0 4px 15px rgba(0,0,0,0.05); transition: box-shadow 0.3s ease, border-color 0.3s ease; }
.subcat-circle-card:hover .subcat-circle-img-wrapper { box-shadow: 0 10px 25px rgba(0,0,0,0.15); border-color: #1a1a1a; }
.subcat-circle-img { width: 100%; height: 100%; object-fit: cover; }
.subcat-name { font-size: 15px; font-weight: 600; color: #1a1a1a; text-transform: uppercase; letter-spacing: 1px; }
.gallery_item { cursor: zoom-in; }
`;

const DEFAULT_SLIDES = [
  { image: '/frontend/images/1000151829.png', subtitle: 'Elegant Designs', title: 'Premium Bags' },
  { image: '/frontend/images/1000151832.png', subtitle: 'Chic & Stylish', title: 'Trendy Wallets' },
  { image: '/frontend/images/1000151833.png', subtitle: 'Luxury Collection', title: 'Exclusive Styles' },
];
const DEFAULT_GALLERY = [1, 2, 3, 4, 5, 6].map((i) => `/frontend/images/gallery_${i}.jpg`);
const CATEGORY_FALLBACKS = ['1000151826.png', '1000151821.png'];
const SUBCATEGORY_FALLBACK =
  'https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80';

const SLIDER_OPTIONS = { items: 1, autoplay: true, loop: true, nav: false, smartSpeed: 1200 };
const GALLERY_OPTIONS = {
  items: 6,
  loop: true,
  margin: 22,
  autoplay: true,
  nav: false,
  dots: false,
  responsive: { 0: { margin: 7, items: 3 }, 575: { margin: 7, items: 6 }, 991: { margin: 22, items: 6 } },
};
const TESTIMONIAL_OPTIONS = { items: 1, loop: true, autoplay: true, smartSpeed: 1200, nav: false, dots: false };

const avatarFor = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;

/* ---------- Carousels (memoised so React never re-renders the DOM Owl has moved) ---------- */

const HomeSlides = memo(function HomeSlides({ slides, onReady }) {
  return (
    <OwlCarousel className="home_slider" options={SLIDER_OPTIONS} onReady={onReady}>
      {slides.map((s, i) => (
        <div className="owl-item" key={i}>
          <div className="home_slider_background" style={{ backgroundImage: `url('${s.image}')`, backgroundPosition: 'center' }} />
          <div className="home_slider_content">
            <div className="home_slider_content_inner">
              <div className="home_slider_subtitle">{s.subtitle}</div>
              <div className="home_slider_title">{s.title}</div>
            </div>
          </div>
        </div>
      ))}
    </OwlCarousel>
  );
});

const GallerySlides = memo(function GallerySlides({ images, onOpen }) {
  const onClick = useCallback(
    (e) => {
      const item = e.target.closest('[data-index]');
      if (!item) return;
      e.preventDefault();
      onOpen(Number(item.dataset.index));
    },
    [onOpen],
  );
  return (
    <OwlCarousel className="gallery_slider" options={GALLERY_OPTIONS} onClick={onClick}>
      {images.map((src, i) => (
        <div className="owl-item gallery_item" key={src} data-index={i}>
          <a className="colorbox" href={src}>
            <img src={src} alt="Gallery" />
          </a>
        </div>
      ))}
    </OwlCarousel>
  );
});

const TestimonialSlides = memo(function TestimonialSlides({ feedbacks }) {
  return (
    <OwlCarousel className="test_slider text-center" options={TESTIMONIAL_OPTIONS}>
      {feedbacks.length ? (
        feedbacks.map((f) => (
          <div className="owl-item" key={f.id}>
            <div className="test_text">&ldquo;{f.message}&rdquo;</div>
            <div className="test_content">
              <div className="test_image">
                <img
                  src={avatarFor(f.name)}
                  onError={(e) => {
                    e.currentTarget.src = '/frontend/images/avatar.svg';
                  }}
                  alt=""
                  style={{ borderRadius: '50%', width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="test_name">{f.name}</div>
              <div className="test_title">
                Reviewing: <a href={`/product/${f.product.slug}`}>{f.product.name}</a>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="owl-item">
          <div className="test_text">&ldquo;No featured feedbacks available at the moment.&rdquo;</div>
          <div className="test_content">
            <div className="test_name">Admin</div>
          </div>
        </div>
      )}
    </OwlCarousel>
  );
});

/* ---------- Page ---------- */

function ProductSection({ subtitle, title, products, style }) {
  return (
    <div className="arrivals" style={style}>
      <div className="container">
        <div className="row">
          <div className="col">
            <div className="section_title_container text-center">
              <div className="section_subtitle">{subtitle}</div>
              <div className="section_title">{title}</div>
            </div>
          </div>
        </div>
        <div className="row products_container">
          {products.length === 0 && (
            <div className="col text-center" style={{ color: '#999', padding: '30px 0' }}>
              New products are coming soon.
            </div>
          )}
          {products.map((p) => (
            <div className="col-lg-4 product_col mb-5" key={p.id}>
              <div className="product">
                <ProductCard product={p} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const slider = useRef(null);

  useEffect(() => {
    api
      .get('/shop/home')
      .then((res) => setData(res.data))
      .catch(() =>
        setData({
          categories: [],
          subcategories: [],
          latestProducts: [],
          featuredProducts: [],
          featuredFeedbacks: [],
          galleries: [],
          homeSlider: [],
          homePromo: [],
        }),
      );
  }, []);

  const slides = useMemo(() => {
    if (!data) return null;
    const custom = data.homeSlider.filter((s) => s.image).map((s) => ({ ...s, image: uploadUrl(s.image) }));
    return custom.length ? custom : DEFAULT_SLIDES;
  }, [data]);

  const galleryImages = useMemo(() => {
    if (!data) return null;
    return data.galleries.length ? data.galleries.map((g) => uploadUrl(g.imagePath)) : DEFAULT_GALLERY;
  }, [data]);

  const onSliderReady = useCallback(($el) => {
    slider.current = $el;
    $el.on('changed.owl.carousel', (event) => {
      if (event.page && event.page.index >= 0) setActiveSlide(event.page.index);
    });
  }, []);

  const openGallery = useCallback((i) => setLightbox(i), []);

  const promo = data?.homePromo || [];
  const hasCustomPromo = promo.length >= 2 && (promo[0]?.image || promo[1]?.image);

  return (
    <ShopLayout page="home" title="BN Traders - Home">
      <style>{HOME_CSS}</style>

      {/* Home slider */}
      <div className="home">
        <div className="home_slider_container">
          {slides && <HomeSlides key={slides.map((s) => s.image).join('|')} slides={slides} onReady={onSliderReady} />}
          <div
            className="home_slider_next d-flex flex-column align-items-center justify-content-center"
            onClick={() => slider.current?.trigger('next.owl.carousel')}
            role="button"
            aria-label="Next slide"
          >
            <img src="/frontend/images/arrow_r.png" alt="" />
          </div>
          <div className="home_slider_dots_container">
            <div className="container">
              <div className="row">
                <div className="col">
                  <div className="home_slider_dots">
                    <ul id="home_slider_custom_dots" className="home_slider_custom_dots">
                      {(slides || []).map((_, i) => (
                        <li
                          key={i}
                          className={`home_slider_custom_dot${activeSlide === i ? ' active' : ''}`}
                          onClick={() => {
                            setActiveSlide(i);
                            slider.current?.trigger('to.owl.carousel', [i, 300]);
                          }}
                        >
                          {String(i + 1).padStart(2, '0')}.<div />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="promo">
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="section_title_container text-center">
                <div className="section_subtitle">explore our</div>
                <div className="section_title">categories</div>
              </div>
            </div>
          </div>
          <div className="row promo_container">
            {(data?.categories || []).map((category, index) => (
              <div className="col-lg-4 promo_col" key={category.id}>
                <Link
                  to={`/categories?category=${category.slug}`}
                  style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="promo_item">
                    <div className="promo_image">
                      <img
                        src={
                          uploadUrl(category.image) ||
                          `/frontend/images/${CATEGORY_FALLBACKS[index % CATEGORY_FALLBACKS.length]}`
                        }
                        alt={category.name}
                        style={{ width: '100%', height: 350, objectFit: 'cover' }}
                      />
                      <div className="promo_content promo_content_2">
                        <div className="promo_title">{category.name}</div>
                        <div className="promo_subtitle">Explore Collection</div>
                      </div>
                    </div>
                    <div className="promo_link">
                      <span
                        style={{ display: 'block', fontFamily: "'Lucida', serif", fontSize: 18, color: '#FFFFFF', lineHeight: '60px' }}
                      >
                        Shop Now
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subcategories */}
      {data?.subcategories?.length > 0 && (
        <div className="subcategories_section" style={{ padding: '100px 0 60px', background: '#ffffff' }}>
          <div className="container">
            <div className="row">
              <div className="col">
                <div className="section_title_container text-center" style={{ marginBottom: 50 }}>
                  <div className="section_subtitle">discover more</div>
                  <div className="section_title">subcategories</div>
                </div>
              </div>
            </div>
            <div className="row justify-content-center">
              {data.subcategories.map((sub) => (
                <div className="col-6 col-md-4 col-lg-2 mb-4" key={sub.id}>
                  <Link to={`/categories?category=${sub.slug}`} className="subcat-circle-card">
                    <div className="subcat-circle-img-wrapper">
                      <img src={uploadUrl(sub.image) || SUBCATEGORY_FALLBACK} className="subcat-circle-img" alt={sub.name} />
                    </div>
                    <div className="subcat-name">{sub.name}</div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProductSection subtitle="only the best" title="new arrivals" products={data?.latestProducts || []} />
      <ProductSection
        subtitle="handpicked for you"
        title="featured products"
        products={data?.featuredProducts || []}
        style={{ paddingTop: 50 }}
      />

      {/* Promo banners */}
      <div className="extra clearfix">
        {hasCustomPromo ? (
          <>
            {promo[0]?.image && (
              <div className="extra_promo extra_promo_1">
                <div className="extra_promo_image" style={{ backgroundImage: `url(${uploadUrl(promo[0].image)})` }} />
                <div className="extra_1_content d-flex flex-column align-items-center justify-content-center text-center">
                  <div className="extra_1_price" style={{ fontSize: 36, lineHeight: 1.2 }}>
                    {promo[0].priceText}
                  </div>
                  <div className="extra_1_title">{promo[0].title}</div>
                  <div className="extra_1_text">{promo[0].text}</div>
                  <div className="button extra_1_button">
                    <Link to={promo[0].btnLink || '/categories'}>{promo[0].btnText || 'Shop Now'}</Link>
                  </div>
                </div>
              </div>
            )}
            {promo[1]?.image && (
              <div className="extra_promo extra_promo_2">
                <div className="extra_promo_image" style={{ backgroundImage: `url(${uploadUrl(promo[1].image)})` }} />
                <div className="extra_2_content d-flex flex-column align-items-center justify-content-center text-center">
                  <div className="extra_1_price" style={{ fontSize: 36, lineHeight: 1.2, color: '#1a1a1a' }}>
                    {promo[1].priceText}
                  </div>
                  <div className="extra_1_title" style={{ color: '#1a1a1a' }}>
                    {promo[1].title}
                  </div>
                  <div className="extra_1_text" style={{ color: '#4a4a4a' }}>
                    {promo[1].text}
                  </div>
                  <div className="button extra_2_button">
                    <Link to={promo[1].btnLink || '/categories'}>{promo[1].btnText || 'Shop Now'}</Link>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="extra_promo extra_promo_1">
              <div className="extra_promo_image" style={{ backgroundImage: 'url(/frontend/images/1000151826.png)' }} />
              <div className="extra_1_content d-flex flex-column align-items-center justify-content-center text-center">
                <div className="extra_1_price" style={{ fontSize: 36, lineHeight: 1.2 }}>
                  Premium
                </div>
                <div className="extra_1_title">Bags</div>
                <div className="extra_1_text">Discover our latest handpicked bags designed to elevate your everyday style.</div>
                <div className="button extra_1_button">
                  <Link to="/categories">Shop Now</Link>
                </div>
              </div>
            </div>
            <div className="extra_promo extra_promo_2">
              <div className="extra_promo_image" style={{ backgroundImage: 'url(/frontend/images/1000151821.png)' }} />
              <div className="extra_2_content d-flex flex-column align-items-center justify-content-center text-center">
                <div className="extra_2_title">
                  <div className="extra_2_center">&amp;</div>
                  <div className="extra_2_top">Chic</div>
                  <div className="extra_2_bottom">Wallets</div>
                </div>
                <div className="extra_2_text">
                  Explore endless possibilities and create your perfect look from our exclusive range.
                </div>
                <div className="button extra_2_button">
                  <Link to="/categories">Shop Now</Link>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Gallery */}
      <div className="gallery">
        <div className="gallery_image" style={{ backgroundImage: 'url(/frontend/images/gallery.jpg)' }} />
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="gallery_title text-center">
                <ul>
                  <li>
                    <a href="#" style={{ fontSize: 48, textTransform: 'none' }} onClick={(e) => e.preventDefault()}>
                      Coming Soon
                    </a>
                  </li>
                </ul>
              </div>
              <div className="gallery_text text-center">
                Get ready for our amazing upcoming products! Stay tuned as we prepare to launch our exciting new collection.
              </div>
              <div className="button gallery_button">
                <Link to="/categories">Stay Tuned</Link>
              </div>
            </div>
          </div>
        </div>
        <div className="gallery_slider_container">
          {galleryImages && <GallerySlides key={galleryImages.join('|')} images={galleryImages} onOpen={openGallery} />}
        </div>
      </div>

      {/* Testimonials */}
      <div className="testimonials">
        <div className="container">
          <div className="row">
            <div className="col">
              <div className="section_title_container text-center">
                <div className="section_subtitle">only the best</div>
                <div className="section_title">testimonials</div>
              </div>
            </div>
          </div>
          <div className="row test_slider_container">
            <div className="col">
              {data && (
                <TestimonialSlides
                  key={data.featuredFeedbacks.map((f) => f.id).join('|') || 'none'}
                  feedbacks={data.featuredFeedbacks}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {lightbox !== null && galleryImages && (
        <Lightbox images={galleryImages} index={lightbox} onClose={() => setLightbox(null)} onChange={setLightbox} />
      )}
    </ShopLayout>
  );
}

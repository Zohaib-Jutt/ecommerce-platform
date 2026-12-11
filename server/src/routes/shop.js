import crypto from 'node:crypto';
import { Router } from 'express';
import {
  Category,
  ContactMessage,
  Feedback,
  Gallery,
  Order,
  Product,
  Subcategory,
  Subscriber,
} from '../models/index.js';
import { assertValid, wordStartRegex, HttpError, isEmail, isObjectId, notFound, nullableStr, round2, str } from '../utils/http.js';
import { priceCart, productCard, productCards, ratingsFor } from '../utils/catalog.js';
import { getSettings, getShippingCharge } from '../utils/settings.js';
import { sendMail } from '../utils/mailer.js';
import { orderConfirmationEmail } from '../emails/templates.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();
const PER_PAGE = 12;

// Stop bots from flooding the public forms
const formLimit = rateLimit({ windowMs: 60_000, max: 5, message: 'Too many submissions. Please wait a minute and try again.' });
const orderLimit = rateLimit({ windowMs: 10 * 60_000, max: 10, message: 'Too many orders from your connection. Please try again later.' });

const json = (doc) => (doc && doc.toJSON ? doc.toJSON() : doc);

/**
 * Search conditions: every word must match the start of a word in the product name,
 * or its subcategory / category name. "red dress" finds "Red Maxi Dress".
 */
async function searchConditions(text) {
  const words = text.split(/\s+/).filter(Boolean).slice(0, 6);
  return Promise.all(
    words.map(async (word) => {
      const re = wordStartRegex(word.length > 3 && /[^s]s$/i.test(word) ? word.slice(0, -1) : word); // "bags" -> "bag"
      const cats = await Category.find({ name: re }).select('_id').lean();
      const subs = await Subcategory.find({ $or: [{ name: re }, { category: { $in: cats.map((c) => c._id) } }] })
        .select('_id')
        .lean();
      return { $or: [{ name: re }, { subcategory: { $in: subs.map((sub) => sub._id) } }] };
    }),
  );
}

/* Header menu categories + global banners (used on every storefront page). */
router.get('/layout', async (_req, res) => {
  const [categories, settings] = await Promise.all([
    Category.find().sort({ createdAt: -1 }).populate({ path: 'subcategories', options: { sort: { createdAt: 1 } } }),
    getSettings(['page_banner', 'newsletter_banner']),
  ]);
  res.json({
    categories: categories.map(json),
    pageBanner: settings.page_banner || null,
    newsletterBanner: settings.newsletter_banner || null,
  });
});

/* Home page data. */
router.get('/home', async (_req, res) => {
  const [categories, subcategories, latest, featured, feedbacks, galleries, settings] = await Promise.all([
    Category.find().sort({ createdAt: -1 }).limit(3),
    Subcategory.aggregate([{ $sample: { size: 6 } }]),
    Product.find().sort({ createdAt: -1 }).limit(6).lean(),
    Product.find({ isFeatured: true }).sort({ createdAt: -1 }).limit(6).lean(),
    Feedback.find({ isFeatured: true, isApproved: true }).sort({ createdAt: -1 }).populate('product', 'name slug').lean(),
    Gallery.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }),
    getSettings(['home_slider', 'home_promo']),
  ]);

  const ratings = await ratingsFor([...latest, ...featured].map((p) => p._id));
  res.json({
    categories: categories.map(json),
    subcategories: subcategories.map((s) => ({ id: String(s._id), name: s.name, slug: s.slug, image: s.image })),
    latestProducts: latest.map((p) => productCard(p, ratings)),
    featuredProducts: featured.map((p) => productCard(p, ratings)),
    featuredFeedbacks: feedbacks
      .filter((f) => f.product)
      .map((f) => ({
        id: String(f._id),
        name: f.name,
        message: f.message,
        rating: f.rating,
        product: { name: f.product.name, slug: f.product.slug },
      })),
    galleries: galleries.map(json),
    homeSlider: Array.isArray(settings.home_slider) ? settings.home_slider : [],
    homePromo: Array.isArray(settings.home_promo) ? settings.home_promo : [],
  });
});

/* Shop listing: ?category=<category or subcategory slug>&q=<search>&page=<n> */
router.get('/products', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const slug = str(req.query.category);
  const q = str(req.query.q).slice(0, 100);

  const categories = await Category.find().sort({ createdAt: 1 }).populate({
    path: 'subcategories',
    options: { sort: { createdAt: 1 } },
  });

  const filter = {};
  let currentCategory = null;
  let currentSubcategory = null;

  if (slug) {
    currentCategory = categories.find((c) => c.slug === slug) || null;
    if (currentCategory) {
      filter.subcategory = { $in: currentCategory.subcategories.map((s) => s._id) };
    } else {
      currentSubcategory = await Subcategory.findOne({ slug }).populate('category');
      // An unknown category shows no products (not the whole catalogue)
      filter.subcategory = currentSubcategory ? currentSubcategory._id : { $in: [] };
    }
  }

  if (q) filter.$and = await searchConditions(q);

  const total = await Product.countDocuments(filter);
  const lastPage = Math.max(1, Math.ceil(total / PER_PAGE));
  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * PER_PAGE)
    .limit(PER_PAGE)
    .lean();

  res.json({
    products: await productCards(products),
    pagination: { page, perPage: PER_PAGE, total, lastPage },
    categories: categories.map(json),
    currentCategory: json(currentCategory),
    currentSubcategory: json(currentSubcategory),
    q,
  });
});

/* Single product page. */
router.get('/products/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate({
    path: 'subcategory',
    populate: { path: 'category' },
  });
  if (!product) throw notFound('Product');

  const [feedbacks, related] = await Promise.all([
    Feedback.find({ product: product._id, isApproved: true }).sort({ createdAt: -1 }),
    Product.find({ subcategory: product.subcategory?._id, _id: { $ne: product._id } })
      .sort({ createdAt: -1 })
      .limit(3)
      .lean(),
  ]);

  const avg = feedbacks.length ? feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length : null;
  res.json({
    product: { ...product.toJSON(), rating: avg === null ? null : Math.round(avg), reviewCount: feedbacks.length },
    feedbacks: feedbacks.map((f) => ({
      id: String(f._id),
      name: f.name,
      rating: f.rating,
      message: f.message,
      createdAt: f.createdAt,
    })),
    relatedProducts: await productCards(related),
  });
});

/* Leave a review. */
router.post('/products/:id/feedback', formLimit, async (req, res) => {
  if (!isObjectId(req.params.id)) throw notFound('Product');
  const product = await Product.findById(req.params.id).select('_id');
  if (!product) throw notFound('Product');

  const b = req.body || {};
  const rating = Number(b.rating);
  const errors = {};
  if (!str(b.name)) errors.name = 'The name field is required.';
  else if (str(b.name).length > 255) errors.name = 'The name may not be longer than 255 characters.';
  if (!isEmail(b.email)) errors.email = 'Please enter a valid email address.';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Please choose a rating from 1 to 5 stars.';
  if (!str(b.message)) errors.message = 'The message field is required.';
  else if (str(b.message).length > 5000) errors.message = 'The message is too long.';
  assertValid(errors);

  await Feedback.create({
    product: product._id,
    name: str(b.name),
    email: str(b.email),
    subject: nullableStr(b.subject),
    rating,
    message: str(b.message),
    isApproved: true, // approved by default, like the original site; admins can hide it later
  });
  res.status(201).json({ message: 'Your feedback has been submitted successfully.' });
});

/* Live search in the header (max 5 results). */
router.get('/search', async (req, res) => {
  const term = str(req.query.term).slice(0, 100);
  if (!term) return res.json([]);
  const products = await Product.find({ $and: await searchConditions(term) })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();
  res.json(products.map((p) => productCard(p)));
});

/* Price the browser's cart from the database (used by the cart and checkout pages). */
router.post('/cart/quote', async (req, res) => {
  const { items, invalid, subtotal } = await priceCart(req.body?.items || []);
  const shipping = await getShippingCharge();
  res.json({ items, invalid, subtotal, shipping, total: items.length ? round2(subtotal + shipping) : 0 });
});

/* Place an order (Cash on Delivery). */
router.post('/orders', orderLimit, async (req, res) => {
  const b = req.body || {};
  const different = b.isShippingDifferent === true || b.isShippingDifferent === 'true' || b.isShippingDifferent === '1';

  const errors = {};
  const required = (field, label, max = 255) => {
    const v = str(b[field]);
    if (!v) errors[field] = `The ${label} field is required.`;
    else if (v.length > max) errors[field] = `The ${label} may not be longer than ${max} characters.`;
  };
  required('firstName', 'first name');
  required('lastName', 'last name');
  if (!isEmail(b.email)) errors.email = 'Please enter a valid email address.';
  required('address', 'address');
  required('town', 'town / city');
  required('zipCode', 'zip code', 20);
  required('phone', 'phone', 20);
  if (str(b.comment).length > 2000) errors.comment = 'The comment is too long.';
  const paymentMethod = str(b.paymentMethod) || 'cod';
  if (paymentMethod !== 'cod') errors.paymentMethod = 'Only Cash on Delivery is available.';
  if (different) {
    required('shippingFirstName', 'shipping first name');
    required('shippingLastName', 'shipping last name');
    required('shippingAddress', 'shipping address');
    required('shippingTown', 'shipping town / city');
    required('shippingZipCode', 'shipping zip code', 20);
    required('shippingPhone', 'shipping phone', 20);
  }
  assertValid(errors);

  const cart = await priceCart(b.items || []);
  if (!cart.items.length && !cart.invalid.length) throw new HttpError(422, 'Your cart is empty.');
  if (cart.invalid.length) {
    throw new HttpError(422, cart.invalid[0].reason, { items: cart.invalid.map((i) => i.reason).join(' ') });
  }

  const shipping = await getShippingCharge();
  const order = await Order.create({
    orderNumber: `ORD-${Date.now().toString(16).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    firstName: str(b.firstName),
    lastName: str(b.lastName),
    email: str(b.email),
    country: 'Pakistan',
    address: str(b.address),
    town: str(b.town),
    zipCode: str(b.zipCode),
    phone: str(b.phone),
    comment: nullableStr(b.comment),
    subtotal: cart.subtotal,
    shipping,
    total: round2(cart.subtotal + shipping),
    paymentMethod,
    paymentStatus: 'pending',
    orderStatus: 'pending',
    isShippingDifferent: different,
    shippingFirstName: different ? str(b.shippingFirstName) : null,
    shippingLastName: different ? str(b.shippingLastName) : null,
    shippingAddress: different ? str(b.shippingAddress) : null,
    shippingTown: different ? str(b.shippingTown) : null,
    shippingZipCode: different ? str(b.shippingZipCode) : null,
    shippingPhone: different ? str(b.shippingPhone) : null,
    items: cart.items.map((i) => ({
      product: i.productId,
      productName: i.name,
      size: i.size,
      color: i.color,
      price: i.price,
      originalPrice: i.originalPrice,
      discountPercentage: i.salePercentage,
      quantity: i.quantity,
    })),
  });

  const mail = orderConfirmationEmail(order);
  await sendMail({ to: order.email, ...mail });

  res.status(201).json({ message: 'Your order has been placed successfully!', orderNumber: order.orderNumber });
});

/* Contact form. */
router.post('/contact', formLimit, async (req, res) => {
  const b = req.body || {};
  const errors = {};
  if (!str(b.name)) errors.name = 'The name field is required.';
  else if (str(b.name).length > 255) errors.name = 'The name may not be longer than 255 characters.';
  if (!isEmail(b.email)) errors.email = 'Please enter a valid email address.';
  if (str(b.subject).length > 255) errors.subject = 'The subject may not be longer than 255 characters.';
  if (!str(b.message)) errors.message = 'The message field is required.';
  else if (str(b.message).length > 5000) errors.message = 'The message is too long.';
  assertValid(errors);

  await ContactMessage.create({
    name: str(b.name),
    email: str(b.email),
    subject: nullableStr(b.subject),
    message: str(b.message),
  });
  res.status(201).json({ message: 'Your message has been sent successfully. We will get back to you soon!' });
});

/* Newsletter. */
router.post('/subscribe', formLimit, async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  if (!isEmail(email)) throw new HttpError(422, 'Please enter a valid email address.', { email: 'Invalid email.' });
  if (await Subscriber.exists({ email })) {
    throw new HttpError(422, 'This email is already subscribed to our newsletter.', { email: 'Already subscribed.' });
  }
  await Subscriber.create({ email });
  res.status(201).json({ message: 'Thank you for subscribing to our newsletter!' });
});

export default router;

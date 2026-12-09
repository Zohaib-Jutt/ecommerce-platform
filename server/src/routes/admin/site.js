import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { ContactMessage, Feedback, Gallery, Order, Product, Subscriber, User } from '../../models/index.js';
import { deleteUpload, imageUpload, storedPath } from '../../middleware/upload.js';
import { assertValid, HttpError, isObjectId, notFound, str, toBool } from '../../utils/http.js';
import { getSettings, getShippingCharge, setSetting } from '../../utils/settings.js';

const router = Router();
const galleryUpload = imageUpload('gallery');
const contentUpload = imageUpload('content');

/* ================= Dashboard ================= */

router.get('/counts', async (_req, res) => {
  const [unreadMessages, pendingOrders] = await Promise.all([
    ContactMessage.countDocuments({ isRead: false }),
    Order.countDocuments({ orderStatus: 'pending' }),
  ]);
  res.json({ unreadMessages, pendingOrders });
});

router.get('/dashboard', async (_req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [totalProducts, subscriberCount, newMessages, statusRows, salesRow, monthlyRows, recentOrders, recentSubscribers] =
    await Promise.all([
      Product.countDocuments(),
      Subscriber.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { orderStatus: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.find({ createdAt: { $gte: start } }).select('total orderStatus createdAt').lean(),
      Order.find().sort({ createdAt: -1 }).limit(5).select('orderNumber firstName lastName total orderStatus createdAt'),
      Subscriber.find().sort({ createdAt: -1 }).limit(5),
    ]);

  const statusCounts = Object.fromEntries(statusRows.map((r) => [r._id, r.count]));
  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ year: d.getFullYear(), month: d.getMonth(), label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }) });
  }
  const monthlySales = months.map(() => 0);
  const monthlyOrders = months.map(() => 0);
  for (const o of monthlyRows) {
    const d = new Date(o.createdAt);
    const idx = months.findIndex((m) => m.year === d.getFullYear() && m.month === d.getMonth());
    if (idx === -1) continue;
    monthlyOrders[idx] += 1;
    if (o.orderStatus !== 'cancelled') monthlySales[idx] += o.total;
  }

  res.json({
    totalProducts,
    subscriberCount,
    newMessages,
    pendingOrders: statusCounts.pending || 0,
    processingOrders: statusCounts.processing || 0,
    completedOrders: statusCounts.completed || 0,
    cancelledOrders: statusCounts.cancelled || 0,
    totalSales: salesRow[0]?.total || 0,
    monthLabels: months.map((m) => m.label),
    monthlySales: monthlySales.map((v) => Math.round(v * 100) / 100),
    monthlyOrders,
    recentOrders,
    recentSubscribers,
  });
});

/* ================= Gallery ================= */

const findGallery = async (id) => {
  if (!isObjectId(id)) throw notFound('Image');
  const g = await Gallery.findById(id);
  if (!g) throw notFound('Image');
  return g;
};

router.get('/galleries', async (_req, res) => {
  res.json(await Gallery.find().sort({ sortOrder: 1, createdAt: 1 }));
});

router.get('/galleries/next-sort-order', async (_req, res) => {
  const last = await Gallery.findOne().sort({ sortOrder: -1 }).lean();
  res.json({ nextSortOrder: (last?.sortOrder || 0) + 1 });
});

router.get('/galleries/:id', async (req, res) => {
  res.json(await findGallery(req.params.id));
});

function readSortOrder(raw) {
  if (str(raw) === '') return null;
  const n = Number(raw);
  if (!Number.isInteger(n)) throw new HttpError(422, 'The sort order must be a whole number.');
  return n;
}

router.post('/galleries', galleryUpload.single('image'), async (req, res) => {
  if (!req.file) throw new HttpError(422, 'Please choose an image to upload.', { image: 'Required.' });
  let sortOrder = readSortOrder(req.body.sortOrder);
  if (sortOrder === null) {
    const last = await Gallery.findOne().sort({ sortOrder: -1 }).lean();
    sortOrder = (last?.sortOrder || 0) + 1;
  }
  const gallery = await Gallery.create({
    imagePath: storedPath('gallery', req.file),
    isActive: toBool(req.body.isActive),
    sortOrder,
  });
  res.status(201).json({ message: 'Image uploaded successfully.', gallery });
});

router.put('/galleries/:id', galleryUpload.single('image'), async (req, res) => {
  const gallery = await findGallery(req.params.id);
  const sortOrder = readSortOrder(req.body.sortOrder);
  if (req.file) {
    deleteUpload(gallery.imagePath);
    gallery.imagePath = storedPath('gallery', req.file);
  }
  gallery.isActive = toBool(req.body.isActive);
  gallery.sortOrder = sortOrder ?? 0;
  await gallery.save();
  res.json({ message: 'Image updated successfully.', gallery });
});

router.delete('/galleries/:id', async (req, res) => {
  const gallery = await findGallery(req.params.id);
  deleteUpload(gallery.imagePath);
  await gallery.deleteOne();
  res.json({ message: 'Image deleted successfully.' });
});

/* ================= Feedbacks ================= */

const findFeedback = async (id) => {
  if (!isObjectId(id)) throw notFound('Feedback');
  const f = await Feedback.findById(id);
  if (!f) throw notFound('Feedback');
  return f;
};

router.get('/feedbacks', async (req, res) => {
  const perPage = 20;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [total, feedbacks] = await Promise.all([
    Feedback.countDocuments(),
    Feedback.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate('product', 'name slug'),
  ]);
  res.json({ feedbacks, pagination: { page, perPage, total, lastPage: Math.max(1, Math.ceil(total / perPage)) } });
});

router.patch('/feedbacks/:id/toggle-approved', async (req, res) => {
  const f = await findFeedback(req.params.id);
  f.isApproved = !f.isApproved;
  await f.save();
  res.json({ message: 'Feedback approval status updated.', feedback: f });
});

router.patch('/feedbacks/:id/toggle-featured', async (req, res) => {
  const f = await findFeedback(req.params.id);
  f.isFeatured = !f.isFeatured;
  await f.save();
  res.json({ message: 'Feedback featured status updated.', feedback: f });
});

router.delete('/feedbacks/:id', async (req, res) => {
  const f = await findFeedback(req.params.id);
  await f.deleteOne();
  res.json({ message: 'Feedback deleted.' });
});

/* ================= Subscribers ================= */

router.get('/subscribers', async (req, res) => {
  const perPage = 20;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const [total, subscribers] = await Promise.all([
    Subscriber.countDocuments(),
    Subscriber.find().sort({ createdAt: -1 }).skip((page - 1) * perPage).limit(perPage),
  ]);
  res.json({ subscribers, pagination: { page, perPage, total, lastPage: Math.max(1, Math.ceil(total / perPage)) } });
});

router.delete('/subscribers/:id', async (req, res) => {
  if (!isObjectId(req.params.id)) throw notFound('Subscriber');
  const s = await Subscriber.findByIdAndDelete(req.params.id);
  if (!s) throw notFound('Subscriber');
  res.json({ message: 'Subscriber removed successfully.' });
});

/* ================= Contact messages ================= */

router.get('/contacts', async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  // Viewing the list marks everything as read (same as the original admin panel)
  await ContactMessage.updateMany({ isRead: false }, { isRead: true });
  res.json(messages);
});

router.delete('/contacts/:id', async (req, res) => {
  if (!isObjectId(req.params.id)) throw notFound('Message');
  const m = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!m) throw notFound('Message');
  res.json({ message: 'Message deleted successfully.' });
});

/* ================= Settings ================= */

router.get('/settings', async (_req, res) => {
  res.json({ shippingCharge: await getShippingCharge() });
});

router.put('/settings/general', async (req, res) => {
  const raw = req.body?.shippingCharge;
  const value = Number(raw);
  if (str(raw) === '' || !Number.isFinite(value) || value < 0) {
    throw new HttpError(422, 'The shipping charge must be a number of 0 or more.', { shippingCharge: 'Invalid.' });
  }
  await setSetting('shipping_charge', Math.round(value * 100) / 100);
  res.json({ message: 'Settings updated successfully!' });
});

router.put('/settings/password', async (req, res) => {
  const { currentPassword, newPassword, newPasswordConfirmation } = req.body || {};
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'The current password field is required.';
  if (!newPassword || String(newPassword).length < 8) errors.newPassword = 'The new password must be at least 8 characters.';
  else if (newPassword !== newPasswordConfirmation) errors.newPasswordConfirmation = 'The new password confirmation does not match.';
  assertValid(errors);

  const user = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(String(currentPassword), user.password))) {
    throw new HttpError(422, 'Current password does not match!', { currentPassword: 'Current password does not match!' });
  }
  user.password = await bcrypt.hash(String(newPassword), 12);
  await user.save();
  res.json({ message: 'Password changed successfully!' });
});

/* ================= Content settings (homepage slider, promos, banners) ================= */

const CONTENT_FILE_FIELDS = new Set([
  'slider_0_image',
  'slider_1_image',
  'slider_2_image',
  'promo_0_image',
  'promo_1_image',
  'page_banner',
  'newsletter_banner',
]);

router.get('/content-settings', async (_req, res) => {
  const s = await getSettings(['home_slider', 'home_promo', 'page_banner', 'newsletter_banner']);
  res.json({
    homeSlider: Array.isArray(s.home_slider) ? s.home_slider : [],
    homePromo: Array.isArray(s.home_promo) ? s.home_promo : [],
    pageBanner: s.page_banner || null,
    newsletterBanner: s.newsletter_banner || null,
  });
});

router.post('/content-settings', contentUpload.any(), async (req, res) => {
  const files = {};
  for (const f of req.files || []) {
    if (!CONTENT_FILE_FIELDS.has(f.fieldname)) throw new HttpError(422, `Unexpected file field "${f.fieldname}".`);
    files[f.fieldname] = storedPath('content', f);
  }
  const parse = (raw) => {
    if (!raw) return null;
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v : null;
    } catch {
      throw new HttpError(422, 'Invalid content data.');
    }
  };
  const existing = await getSettings(['home_slider', 'home_promo', 'page_banner', 'newsletter_banner']);

  const slider = parse(req.body.slider);
  if (slider) {
    const old = Array.isArray(existing.home_slider) ? existing.home_slider : [];
    const next = slider.slice(0, 3).map((s, i) => {
      let image = old[i]?.image || null;
      if (files[`slider_${i}_image`]) {
        deleteUpload(image);
        image = files[`slider_${i}_image`];
      }
      return {
        subtitle: str(s?.subtitle).slice(0, 255),
        title: str(s?.title).slice(0, 255),
        btnText: str(s?.btnText) || 'Stay Tuned',
        btnLink: str(s?.btnLink) || '#',
        image,
      };
    });
    await setSetting('home_slider', next);
  }

  const promo = parse(req.body.promo);
  if (promo) {
    const old = Array.isArray(existing.home_promo) ? existing.home_promo : [];
    const next = promo.slice(0, 2).map((p, i) => {
      let image = old[i]?.image || null;
      if (files[`promo_${i}_image`]) {
        deleteUpload(image);
        image = files[`promo_${i}_image`];
      }
      return {
        priceText: str(p?.priceText).slice(0, 255),
        title: str(p?.title).slice(0, 255),
        text: str(p?.text).slice(0, 1000),
        btnText: str(p?.btnText) || 'Shop Now',
        btnLink: str(p?.btnLink) || '/categories',
        image,
      };
    });
    await setSetting('home_promo', next);
  }

  for (const key of ['page_banner', 'newsletter_banner']) {
    if (files[key]) {
      deleteUpload(existing[key]);
      await setSetting(key, files[key]);
    }
  }

  res.json({ message: 'Content settings updated successfully!' });
});

export default router;

import { Router } from 'express';
import { Category, Feedback, Product, Subcategory } from '../../models/index.js';
import { deleteUpload, imageUpload, storedPath } from '../../middleware/upload.js';
import { assertValid, HttpError, isObjectId, notFound, str, toBool, slugify, escapeRegex } from '../../utils/http.js';

const router = Router();
const categoryUpload = imageUpload('categories');
const subcategoryUpload = imageUpload('subcategories');
const productUpload = imageUpload('products');

const findOr404 = async (Model, id, label) => {
  if (!isObjectId(id)) throw notFound(label);
  const doc = await Model.findById(id);
  if (!doc) throw notFound(label);
  return doc;
};

/** Case-insensitive uniqueness check for name and its slug. */
async function assertUniqueName(Model, name, ignoreId, field = 'name') {
  const slug = slugify(name);
  if (!slug) return { name: `The ${field} must contain letters or numbers.` };
  const clash = await Model.findOne({
    _id: { $ne: ignoreId },
    $or: [{ name: new RegExp(`^${escapeRegex(name)}$`, 'i') }, { slug }],
  }).lean();
  if (clash) return { name: `The ${field} has already been taken.` };

  // Categories and subcategories share the shop's "?category=<slug>" filter, so their slugs must not clash.
  const other = Model === Category ? Subcategory : Model === Subcategory ? Category : null;
  if (other && (await other.exists({ slug }))) {
    const kind = other === Category ? 'category' : 'subcategory';
    return { name: `A ${kind} with this name already exists. Please choose a different name.` };
  }
  return {};
}

/** Deletes products (and their images + reviews). */
async function deleteProducts(products) {
  for (const p of products) p.images.forEach((img) => deleteUpload(img.path));
  const ids = products.map((p) => p._id);
  await Feedback.deleteMany({ product: { $in: ids } });
  await Product.deleteMany({ _id: { $in: ids } });
}

/* ================= Categories ================= */

router.get('/categories', async (_req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 }).populate('subcategories');
  res.json(categories.map((c) => ({ ...c.toJSON(), subcategoryCount: c.subcategories.length })));
});

router.get('/categories/:id', async (req, res) => {
  res.json(await findOr404(Category, req.params.id, 'Category'));
});

router.post('/categories', categoryUpload.single('image'), async (req, res) => {
  const name = str(req.body.name);
  const errors = name ? await assertUniqueName(Category, name) : { name: 'The name field is required.' };
  assertValid(errors);
  const category = await Category.create({
    name,
    slug: slugify(name),
    image: req.file ? storedPath('categories', req.file) : null,
  });
  res.status(201).json({ message: 'Category created successfully.', category });
});

router.put('/categories/:id', categoryUpload.single('image'), async (req, res) => {
  const category = await findOr404(Category, req.params.id, 'Category');
  const name = str(req.body.name);
  const errors = name ? await assertUniqueName(Category, name, category._id) : { name: 'The name field is required.' };
  assertValid(errors);
  category.name = name;
  category.slug = slugify(name);
  if (req.file) {
    deleteUpload(category.image);
    category.image = storedPath('categories', req.file);
  }
  await category.save();
  res.json({ message: 'Category updated successfully.', category });
});

router.delete('/categories/:id', async (req, res) => {
  const category = await findOr404(Category, req.params.id, 'Category');
  const subs = await Subcategory.find({ category: category._id });
  await deleteProducts(await Product.find({ subcategory: { $in: subs.map((s) => s._id) } }));
  subs.forEach((s) => deleteUpload(s.image));
  await Subcategory.deleteMany({ category: category._id });
  deleteUpload(category.image);
  await category.deleteOne();
  res.json({ message: 'Category deleted successfully.' });
});

/* ================= Subcategories ================= */

router.get('/subcategories', async (_req, res) => {
  const subs = await Subcategory.find().sort({ createdAt: -1 }).populate('category', 'name slug');
  res.json(subs);
});

router.get('/subcategories/:id', async (req, res) => {
  res.json(await findOr404(Subcategory, req.params.id, 'Subcategory'));
});

async function validateSubcategory(body, ignoreId) {
  const name = str(body.name);
  const categoryId = str(body.category);
  const errors = {};
  if (!isObjectId(categoryId) || !(await Category.exists({ _id: categoryId }))) {
    errors.category = 'Please choose a valid category.';
  }
  Object.assign(errors, name ? await assertUniqueName(Subcategory, name, ignoreId) : { name: 'The name field is required.' });
  assertValid(errors);
  return { name, categoryId };
}

router.post('/subcategories', subcategoryUpload.single('image'), async (req, res) => {
  const { name, categoryId } = await validateSubcategory(req.body);
  const subcategory = await Subcategory.create({
    category: categoryId,
    name,
    slug: slugify(name),
    image: req.file ? storedPath('subcategories', req.file) : null,
  });
  res.status(201).json({ message: 'Subcategory created successfully.', subcategory });
});

router.put('/subcategories/:id', subcategoryUpload.single('image'), async (req, res) => {
  const sub = await findOr404(Subcategory, req.params.id, 'Subcategory');
  const { name, categoryId } = await validateSubcategory(req.body, sub._id);
  sub.name = name;
  sub.slug = slugify(name);
  sub.category = categoryId;
  if (req.file) {
    deleteUpload(sub.image);
    sub.image = storedPath('subcategories', req.file);
  }
  await sub.save();
  res.json({ message: 'Subcategory updated successfully.', subcategory: sub });
});

router.delete('/subcategories/:id', async (req, res) => {
  const sub = await findOr404(Subcategory, req.params.id, 'Subcategory');
  await deleteProducts(await Product.find({ subcategory: sub._id }));
  deleteUpload(sub.image);
  await sub.deleteOne();
  res.json({ message: 'Subcategory deleted successfully.' });
});

/* ================= Products ================= */

router.get('/products', async (_req, res) => {
  const products = await Product.find()
    .sort({ createdAt: -1 })
    .populate({ path: 'subcategory', select: 'name category', populate: { path: 'category', select: 'name' } });
  res.json(products);
});

router.get('/products/:id', async (req, res) => {
  res.json(await findOr404(Product, req.params.id, 'Product'));
});

function parseList(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    throw new HttpError(422, 'Invalid sizes or colors data.');
  }
}

async function readProductForm(req, ignoreId, { requireImages }) {
  const b = req.body;
  const name = str(b.name);
  const price = Number(b.price);
  const isOnSale = toBool(b.isOnSale);
  const salePercentage = str(b.salePercentage) === '' ? null : Number(b.salePercentage);
  const hasSizes = toBool(b.hasSizes);
  const hasColors = toBool(b.hasColors);

  const errors = {};
  const subId = str(b.subcategory);
  if (!isObjectId(subId) || !(await Subcategory.exists({ _id: subId }))) errors.subcategory = 'Please choose a valid subcategory.';
  Object.assign(errors, name ? await assertUniqueName(Product, name, ignoreId) : { name: 'The name field is required.' });
  if (str(b.price) === '' || !Number.isFinite(price) || price < 0) errors.price = 'The price must be a number of 0 or more.';
  if (salePercentage !== null && (!Number.isInteger(salePercentage) || salePercentage < 1 || salePercentage > 99)) {
    errors.salePercentage = 'The sale percentage must be a whole number between 1 and 99.';
  }
  if (isOnSale && salePercentage === null) errors.salePercentage = 'Enter a sale percentage for a product on sale.';
  if (requireImages && !(req.files && req.files.length)) errors.images = 'Please upload at least one image.';
  if (str(b.description).length > 50000) errors.description = 'The description is too long.';
  assertValid(errors);

  const sizes = hasSizes
    ? parseList(b.sizes)
        .map((s) => ({ size: str(s?.size).slice(0, 50), details: str(s?.details).slice(0, 255) || null }))
        .filter((s) => s.size)
    : [];
  const colors = hasColors
    ? parseList(b.colors)
        .map((c) => ({
          name: str(c?.name).slice(0, 50),
          colorCode: /^#[0-9a-f]{6}$/i.test(str(c?.colorCode)) ? str(c.colorCode) : null,
        }))
        .filter((c) => c.name)
    : [];

  return {
    subcategory: subId,
    name,
    slug: slugify(name),
    description: String(b.description ?? ''),
    price: Math.round(price * 100) / 100,
    isOnSale,
    salePercentage,
    isFeatured: toBool(b.isFeatured),
    inStock: toBool(b.inStock),
    hasSizes: hasSizes && sizes.length > 0,
    hasColors: hasColors && colors.length > 0,
    sizes,
    colors,
  };
}

router.post('/products', productUpload.array('images', 20), async (req, res) => {
  const data = await readProductForm(req, undefined, { requireImages: true });
  data.images = req.files.map((f, i) => ({ path: storedPath('products', f), isPrimary: i === 0 }));
  const product = await Product.create(data);
  res.status(201).json({ message: 'Product created successfully.', product });
});

router.put('/products/:id', productUpload.array('images', 20), async (req, res) => {
  const product = await findOr404(Product, req.params.id, 'Product');
  const data = await readProductForm(req, product._id, { requireImages: false });
  Object.assign(product, data);
  const hadImages = product.images.length > 0;
  (req.files || []).forEach((f, i) => {
    product.images.push({ path: storedPath('products', f), isPrimary: !hadImages && i === 0 });
  });
  await product.save();
  res.json({ message: 'Product updated successfully.', product });
});

router.delete('/products/:id', async (req, res) => {
  const product = await findOr404(Product, req.params.id, 'Product');
  await deleteProducts([product]);
  res.json({ message: 'Product deleted successfully.' });
});

router.delete('/products/:id/images/:imageId', async (req, res) => {
  const product = await findOr404(Product, req.params.id, 'Product');
  const image = product.images.id(req.params.imageId);
  if (!image) throw notFound('Image');
  if (product.images.length === 1) throw new HttpError(422, 'A product needs at least one image. Upload another before removing this one.');
  const wasPrimary = image.isPrimary;
  deleteUpload(image.path);
  image.deleteOne();
  if (wasPrimary && product.images.length) product.images[0].isPrimary = true;
  await product.save();
  res.json({ message: 'Image removed successfully.', product });
});

export default router;

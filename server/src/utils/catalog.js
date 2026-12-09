import { Feedback, Product } from '../models/index.js';
import { HttpError, isObjectId, round2 } from './http.js';

export const salePriceOf = (p) =>
  p.isOnSale && p.salePercentage ? round2(p.price - (p.price * p.salePercentage) / 100) : round2(p.price);

/** Map of productId -> { avg, count } built from approved reviews. */
export async function ratingsFor(productIds) {
  if (!productIds.length) return new Map();
  const rows = await Feedback.aggregate([
    { $match: { product: { $in: productIds }, isApproved: true } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), { avg: r.avg, count: r.count }]));
}

export function primaryImage(p) {
  if (!p.images || !p.images.length) return null;
  return (p.images.find((i) => i.isPrimary) || p.images[0]).path;
}

/** Compact product shape used by product cards, search and related lists. */
export function productCard(p, ratings = new Map()) {
  const r = ratings.get(String(p._id));
  return {
    id: String(p._id),
    name: p.name,
    slug: p.slug,
    price: p.price,
    salePrice: salePriceOf(p),
    isOnSale: Boolean(p.isOnSale && p.salePercentage),
    salePercentage: p.salePercentage,
    isFeatured: p.isFeatured,
    inStock: p.inStock,
    image: primaryImage(p),
    rating: r ? Math.round(r.avg) : null,
    reviewCount: r ? r.count : 0,
  };
}

export async function productCards(products) {
  const ratings = await ratingsFor(products.map((p) => p._id));
  return products.map((p) => productCard(p, ratings));
}

/**
 * Prices a cart on the server from the database (never trusts prices sent by the browser).
 * Input: [{ productId, quantity, size, color }]
 * Returns { items, invalid, subtotal } where invalid lists lines that can't be bought.
 */
export async function priceCart(rawItems) {
  if (!Array.isArray(rawItems)) throw new HttpError(422, 'Cart items must be a list.');
  if (rawItems.length > 100) throw new HttpError(422, 'Too many items in the cart.');

  const ids = [...new Set(rawItems.map((i) => i && i.productId).filter(isObjectId))];
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const items = [];
  const invalid = [];
  for (const raw of rawItems) {
    const key = raw?.key ?? null;
    const p = raw && isObjectId(raw.productId) ? byId.get(raw.productId) : null;
    if (!p) {
      invalid.push({ key, reason: 'This product is no longer available.' });
      continue;
    }
    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
      invalid.push({ key, name: p.name, reason: 'Quantity must be a whole number between 1 and 1000.' });
      continue;
    }
    if (!p.inStock) {
      invalid.push({ key, name: p.name, reason: `${p.name} is out of stock.` });
      continue;
    }

    let size = raw.size ? String(raw.size) : null;
    if (p.hasSizes && p.sizes.length) {
      const match = p.sizes.find((s) => s.size.toLowerCase() === (size || '').toLowerCase());
      if (!match) {
        invalid.push({ key, name: p.name, reason: `Please choose a valid size for ${p.name}.` });
        continue;
      }
      size = match.size;
    } else {
      size = null;
    }

    let color = raw.color ? String(raw.color) : null;
    if (p.hasColors && p.colors.length) {
      const match = p.colors.find((c) => c.name.toLowerCase() === (color || '').toLowerCase());
      if (!match) {
        invalid.push({ key, name: p.name, reason: `Please choose a valid color for ${p.name}.` });
        continue;
      }
      color = match.name;
    } else {
      color = null;
    }

    const price = salePriceOf(p);
    const onSale = Boolean(p.isOnSale && p.salePercentage);
    items.push({
      key,
      productId: String(p._id),
      name: p.name,
      slug: p.slug,
      image: primaryImage(p),
      size,
      color,
      quantity,
      price,
      originalPrice: p.price,
      isOnSale: onSale,
      salePercentage: onSale ? p.salePercentage : null,
      lineTotal: round2(price * quantity),
    });
  }

  const subtotal = round2(items.reduce((sum, i) => sum + i.lineTotal, 0));
  return { items, invalid, subtotal };
}

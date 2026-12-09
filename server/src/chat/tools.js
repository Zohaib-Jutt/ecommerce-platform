/**
 * Tools the AI assistant can call. Each one reads real data from MongoDB, so the
 * assistant never has to guess products, prices or order details.
 */
import { Category, Order, Product, Subcategory } from '../models/index.js';
import { escapeRegex, round2, str } from '../utils/http.js';
import { productCards, ratingsFor, salePriceOf } from '../utils/catalog.js';
import { getShippingCharge } from '../utils/settings.js';

export const STORE_CONTACT = {
  address: 'Regal City, Shop No. 15 16, A-Block, Sheikhupura, Pakistan',
  email: 'sales@bn-traders.store',
  phone: '03019596403',
  contactPage: '/contact',
};

/* ---------- Definitions sent to OpenAI ---------- */

export const TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'search_products',
      description:
        'Search the store catalogue. Use for any question about what the store sells, prices, colours, sizes, sales or stock. ' +
        'Returns at most 8 products. Prices are in Pakistani rupees (PKR) and already include any sale discount.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Keywords in English, e.g. "black handbag" or "party clutch". Leave empty to browse.',
          },
          category: {
            type: 'string',
            description: 'Optional category or subcategory name, e.g. "Bags" or "Wallets".',
          },
          min_price: { type: 'number', description: 'Optional lowest price in PKR.' },
          max_price: { type: 'number', description: 'Optional highest price in PKR.' },
          on_sale_only: { type: 'boolean', description: 'Only return discounted products.' },
          in_stock_only: { type: 'boolean', description: 'Only return products that are in stock.' },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_product_details',
      description: 'Full details of one product: description, size chart, colours, stock, rating. Use the slug from search_products.',
      parameters: {
        type: 'object',
        properties: { slug: { type: 'string', description: 'Product slug, e.g. "embroidered-peasant-blouse".' } },
        required: ['slug'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_categories',
      description: 'All categories and subcategories the store has, with links to browse them.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'track_order',
      description:
        'Look up the status of an order. Needs BOTH the order number (looks like ORD-XXXX) and the email address used at checkout. ' +
        'Ask the customer for whichever is missing before calling.',
      parameters: {
        type: 'object',
        properties: {
          order_number: { type: 'string', description: 'Order number, e.g. ORD-19B0F3A2C4D1234' },
          email: { type: 'string', description: 'Email address used when placing the order.' },
        },
        required: ['order_number', 'email'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_store_info',
      description: 'Shipping charge, payment methods, delivery area and contact details of the store.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
];

/* ---------- Implementations ---------- */

/** "dresses" -> "dress", "bags" -> "bag" so searches match singular and plural names. */
function stem(word) {
  if (word.length > 4 && /(ss|ch|sh|x)es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

const stripHtml = (html) =>
  String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Subcategory ids whose own name, or whose category's name, matches the regex. */
async function subcategoryIdsMatching(regex) {
  const cats = await Category.find({ name: regex }).select('_id').lean();
  const subs = await Subcategory.find({ $or: [{ name: regex }, { category: { $in: cats.map((c) => c._id) } }] })
    .select('_id')
    .lean();
  return subs.map((s) => s._id);
}

/** Compact product summary for the model (cards for the browser are built separately). */
function summarize(p, subNames, ratings) {
  const r = ratings.get(String(p._id));
  const onSale = Boolean(p.isOnSale && p.salePercentage);
  const sub = subNames.get(String(p.subcategory));
  return {
    name: p.name,
    slug: p.slug,
    price: salePriceOf(p),
    ...(onSale ? { original_price: p.price, discount_percent: p.salePercentage } : {}),
    in_stock: p.inStock,
    category: sub?.category || null,
    subcategory: sub?.name || null,
    colors: p.hasColors ? p.colors.map((c) => c.name) : [],
    sizes: p.hasSizes ? p.sizes.map((s) => s.size) : [],
    rating: r ? `${r.avg.toFixed(1)} / 5 from ${r.count} review(s)` : 'no reviews yet',
    link: `/product/${p.slug}`,
  };
}

async function subcategoryNames(products) {
  const ids = [...new Set(products.map((p) => String(p.subcategory)))];
  const subs = await Subcategory.find({ _id: { $in: ids } }).populate('category', 'name').lean();
  return new Map(subs.map((s) => [String(s._id), { name: s.name, category: s.category?.name || null }]));
}

async function searchProducts(args) {
  const filter = {};
  const and = [];

  const category = str(args.category);
  if (category) {
    const subIds = await subcategoryIdsMatching(new RegExp(escapeRegex(stem(category.toLowerCase())), 'i'));
    filter.subcategory = { $in: subIds };
  }
  if (args.on_sale_only) Object.assign(filter, { isOnSale: true, salePercentage: { $gt: 0 } });
  if (args.in_stock_only) filter.inStock = true;

  const words = str(args.query)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2)
    .slice(0, 6)
    .map(stem);

  const conditionFor = async (word) => {
    const re = new RegExp(escapeRegex(word), 'i');
    const subIds = await subcategoryIdsMatching(re);
    return { $or: [{ name: re }, { description: re }, { 'colors.name': re }, { subcategory: { $in: subIds } }] };
  };
  for (const w of words) and.push(await conditionFor(w));

  const find = (conditions) =>
    Product.find(conditions.length ? { ...filter, $and: conditions } : filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(200)
      .lean();

  // Every word must match; if nothing does, fall back to products matching any of the words.
  let products = await find(and);
  let matchedAllWords = true;
  if (!products.length && and.length > 1) {
    products = await find([{ $or: and.map((c) => c.$or).flat() }]);
    matchedAllWords = false;
  }

  const min = Number(args.min_price);
  const max = Number(args.max_price);
  products = products.filter((p) => {
    const price = salePriceOf(p);
    if (Number.isFinite(min) && args.min_price !== undefined && price < min) return false;
    if (Number.isFinite(max) && args.max_price !== undefined && price > max) return false;
    return true;
  });

  const total = products.length;
  products = products.slice(0, 8);
  const [subNames, ratings] = await Promise.all([subcategoryNames(products), ratingsFor(products.map((p) => p._id))]);
  return {
    data: {
      total_matches: total,
      ...(matchedAllWords ? {} : { note: 'No product matched every keyword; these match some of them.' }),
      products: products.map((p) => summarize(p, subNames, ratings)),
    },
    products,
  };
}

async function getProductDetails(args) {
  const slug = str(args.slug).toLowerCase();
  const p = await Product.findOne({ slug }).lean();
  if (!p) return { data: { error: `No product with slug "${slug}". Use search_products to find the right one.` }, products: [] };
  const [subNames, ratings] = await Promise.all([subcategoryNames([p]), ratingsFor([p._id])]);
  return {
    data: {
      ...summarize(p, subNames, ratings),
      description: stripHtml(p.description).slice(0, 1200),
      size_chart: p.hasSizes ? p.sizes.map((s) => ({ size: s.size, details: s.details || '' })) : [],
    },
    products: [p],
  };
}

async function listCategories() {
  const categories = await Category.find()
    .sort({ name: 1 })
    .populate({ path: 'subcategories', options: { sort: { name: 1 } } });
  return {
    data: categories.map((c) => ({
      name: c.name,
      link: `/categories?category=${c.slug}`,
      subcategories: (c.subcategories || []).map((s) => ({ name: s.name, link: `/categories?category=${s.slug}` })),
    })),
    products: [],
  };
}

const STATUS_MEANING = {
  pending: 'Order received and waiting to be confirmed by the store.',
  processing: 'Order confirmed and being prepared or shipped.',
  completed: 'Order delivered / completed.',
  cancelled: 'Order was cancelled.',
};

async function trackOrder(args) {
  const orderNumber = str(args.order_number).replace(/^#/, '').toUpperCase();
  const email = str(args.email).toLowerCase();
  const notFound = {
    data: { error: 'No order found with that order number and email. Ask the customer to double-check both (the order number is in the confirmation email).' },
    products: [],
  };
  if (!orderNumber || !email) return notFound;

  const order = await Order.findOne({ orderNumber }).lean();
  // The email must match too, so nobody can look up someone else's order by guessing numbers.
  if (!order || String(order.email).toLowerCase() !== email) return notFound;

  return {
    data: {
      order_number: order.orderNumber,
      status: order.orderStatus,
      status_meaning: STATUS_MEANING[order.orderStatus],
      placed_on: new Date(order.createdAt).toDateString(),
      payment_method: order.paymentMethod === 'cod' ? 'Cash on delivery' : order.paymentMethod,
      items: order.items.map((i) => ({
        name: i.productName,
        quantity: i.quantity,
        ...(i.size ? { size: i.size } : {}),
        ...(i.color ? { color: i.color } : {}),
      })),
      subtotal: round2(order.subtotal),
      shipping: round2(order.shipping),
      total: round2(order.total),
      deliver_to_town: order.isShippingDifferent ? order.shippingTown : order.town,
    },
    products: [],
  };
}

async function getStoreInfo() {
  return {
    data: {
      store_name: 'BN Traders',
      shipping_charge_pkr: await getShippingCharge(),
      shipping_note: 'One flat shipping charge per order.',
      payment_methods: ['Cash on delivery (COD) only'],
      delivery_area: 'Pakistan',
      contact: STORE_CONTACT,
      not_available_here:
        'Delivery times, returns and exchanges are not listed on the website: ask the customer to contact the store by phone or email for these.',
    },
    products: [],
  };
}

const IMPLEMENTATIONS = {
  search_products: searchProducts,
  get_product_details: getProductDetails,
  list_categories: listCategories,
  track_order: trackOrder,
  get_store_info: getStoreInfo,
};

/**
 * Runs one tool call. Returns { data, products } where data goes back to the model
 * and products are the Mongo documents it saw (used to show product cards).
 */
export async function runTool(name, rawArgs) {
  const impl = IMPLEMENTATIONS[name];
  if (!impl) return { data: { error: `Unknown tool ${name}` }, products: [] };
  let args = {};
  try {
    args = rawArgs ? JSON.parse(rawArgs) : {};
  } catch {
    return { data: { error: 'Arguments were not valid JSON.' }, products: [] };
  }
  try {
    return await impl(args && typeof args === 'object' ? args : {});
  } catch (err) {
    console.error(`Chat tool ${name} failed:`, err);
    return { data: { error: 'The lookup failed. Apologise and suggest trying again or contacting the store.' }, products: [] };
  }
}

export { productCards };

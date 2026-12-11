/**
 * Seeds the database.
 *   npm run seed        -> creates/updates the admin account
 *   npm run seed:demo   -> admin account + sample categories, products and reviews
 *                          (only when the store has no categories yet)
 */
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './config/db.js';
import { CLIENT_PUBLIC, UPLOAD_DIR } from './config/env.js';
import { Category, Feedback, Product, Subcategory, User } from './models/index.js';
import { setSetting } from './utils/settings.js';
import { slugify } from './utils/http.js';

const ADMIN = { name: 'Admin', email: 'admin@bntraders.com', password: '123ADMINzxc' };
const TEMPLATE_IMAGES = path.join(CLIENT_PUBLIC, 'frontend', 'images');

function copyDemoImage(file) {
  const src = path.join(TEMPLATE_IMAGES, file);
  if (!fs.existsSync(src)) return null;
  const dir = path.join(UPLOAD_DIR, 'demo');
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(src, path.join(dir, file));
  return `demo/${file}`;
}

const SIZES = [
  { size: 'S', details: 'Chest 34", Waist 28", Length 52"' },
  { size: 'M', details: 'Chest 36", Waist 30", Length 53"' },
  { size: 'L', details: 'Chest 38", Waist 32", Length 54"' },
];

const CATALOG = [
  {
    name: 'Bags',
    image: '1000151826.png',
    subcategories: [
      {
        name: 'Handbags',
        image: '1000151821.png',
        products: [
          {
            name: 'Classic Leather Handbag',
            price: 4500,
            isOnSale: true,
            salePercentage: 10,
            isFeatured: true,
            images: ['1000151821.png', '1000151826.png'],
            colors: [
              { name: 'Maroon', colorCode: '#6b1e2b' },
              { name: 'Tan', colorCode: '#b5702d' },
              { name: 'Blush Pink', colorCode: '#e8958a' },
            ],
            description:
              '<p>A timeless structured handbag in premium faux leather with a sturdy top handle and a detachable shoulder strap.</p><ul><li>Magnetic flap closure</li><li>Two inner compartments</li><li>Gold-tone hardware</li></ul>',
          },
          {
            name: 'Mini Top-Handle Bag',
            price: 3200,
            images: ['1000151826.png'],
            description: '<p>A compact top-handle bag that fits your phone, keys and essentials. Perfect for day outings.</p>',
          },
        ],
      },
      {
        name: 'Party Clutches',
        image: '1000151829.png',
        products: [
          {
            name: 'Crystal Mini Clutch',
            price: 2800,
            isFeatured: true,
            images: ['1000151829.png'],
            colors: [
              { name: 'Gold', colorCode: '#c9a55c' },
              { name: 'Silver', colorCode: '#bfc1c2' },
              { name: 'Black', colorCode: '#111111' },
            ],
            description: '<p>A sparkling crystal-studded mini clutch with a soft ruched handle and a chain strap. Ideal for weddings and parties.</p>',
          },
        ],
      },
    ],
  },
  {
    name: 'Wallets',
    image: '1000151833.png',
    subcategories: [
      {
        name: "Women's Wallets",
        image: '1000151832.png',
        products: [
          {
            name: 'Long Zip Wallet',
            price: 1800,
            isOnSale: true,
            salePercentage: 15,
            images: ['1000151833.png'],
            colors: [
              { name: 'Black', colorCode: '#111111' },
              { name: 'Teal', colorCode: '#1f5f63' },
              { name: 'Mustard', colorCode: '#d39b2a' },
            ],
            description: '<p>A slim long wallet with a zip-around closure, 12 card slots and a coin pocket.</p>',
          },
          {
            name: 'Envelope Card Wallet',
            price: 1500,
            isFeatured: true,
            images: ['1000151832.png'],
            description: '<p>A minimal envelope-style wallet for cards and notes, with a snap button closure.</p>',
          },
        ],
      },
    ],
  },
  {
    name: 'Clothing',
    image: 'product_5.jpg',
    subcategories: [
      {
        name: 'Dresses',
        image: 'product_9.jpg',
        products: [
          {
            name: 'Red Maxi Dress',
            price: 5200,
            isFeatured: true,
            images: ['product_5.jpg'],
            sizes: SIZES,
            description: '<p>A flowing off-shoulder maxi dress in a vibrant red. Lightweight fabric, perfect for summer evenings.</p>',
          },
          {
            name: 'White Summer Dress',
            price: 4300,
            images: ['product_9.jpg', 'product_11.jpg'],
            sizes: SIZES,
            description: '<p>A breezy white dress with delicate straps and a relaxed fit.</p>',
          },
          {
            name: 'Red Wrap Dress',
            price: 4800,
            isOnSale: true,
            salePercentage: 20,
            images: ['product_12.jpg'],
            sizes: SIZES,
            description: '<p>A classic wrap dress with long sleeves and a flattering tie waist.</p>',
          },
        ],
      },
      {
        name: 'Tops',
        image: 'product_3.jpg',
        products: [
          {
            name: 'Embroidered Peasant Blouse',
            price: 2600,
            images: ['product_3.jpg'],
            sizes: SIZES.map((s) => ({ size: s.size, details: null })),
            description: '<p>A boho-style blouse with hand-embroidered details and bell sleeves.</p>',
          },
          {
            name: 'Orange Basic Tee',
            price: 1200,
            inStock: false,
            images: ['product_6.jpg'],
            sizes: SIZES.map((s) => ({ size: s.size, details: null })),
            description: '<p>A soft cotton crew-neck tee in a bright orange shade.</p>',
          },
        ],
      },
    ],
  },
];

const REVIEWS = [
  { product: 'Classic Leather Handbag', name: 'Ayesha Khan', rating: 5, featured: true, message: 'Beautiful bag and great quality. The colour is exactly like the pictures. Delivery was quick too!' },
  { product: 'Long Zip Wallet', name: 'Sana Ahmed', rating: 4, featured: true, message: 'Lots of space for cards and the zip feels strong. Very happy with this wallet.' },
  { product: 'Red Maxi Dress', name: 'Hira Malik', rating: 5, featured: true, message: 'Wore it to a wedding and got so many compliments. The size guide was accurate.' },
  { product: 'Crystal Mini Clutch', name: 'Fatima Raza', rating: 4, featured: false, message: 'Elegant clutch, fits my phone and lipstick. Would buy again.' },
];

async function seedAdmin() {
  const hash = await bcrypt.hash(ADMIN.password, 12);
  await User.findOneAndUpdate(
    { email: ADMIN.email },
    { name: ADMIN.name, email: ADMIN.email, password: hash },
    { upsert: true },
  );
  console.log(`Admin account ready: ${ADMIN.email} / ${ADMIN.password}`);
}

async function seedDemo() {
  if (await Category.exists({})) {
    console.log('The store already has categories, so demo data was skipped.');
    return;
  }
  // Create items one by one so "latest" ordering on the home page is predictable.
  for (const cat of CATALOG) {
    const category = await Category.create({ name: cat.name, slug: slugify(cat.name), image: copyDemoImage(cat.image) });
    for (const sub of cat.subcategories) {
      const subcategory = await Subcategory.create({
        category: category._id,
        name: sub.name,
        slug: slugify(sub.name),
        image: copyDemoImage(sub.image),
      });
      for (const p of sub.products) {
        await Product.create({
          subcategory: subcategory._id,
          name: p.name,
          slug: slugify(p.name),
          description: p.description,
          price: p.price,
          isOnSale: Boolean(p.isOnSale),
          salePercentage: p.salePercentage ?? null,
          isFeatured: Boolean(p.isFeatured),
          inStock: p.inStock ?? true,
          hasSizes: Boolean(p.sizes?.length),
          hasColors: Boolean(p.colors?.length),
          sizes: p.sizes || [],
          colors: p.colors || [],
          images: p.images.map((img, i) => ({ path: copyDemoImage(img), isPrimary: i === 0 })).filter((i) => i.path),
        });
      }
    }
  }
  for (const r of REVIEWS) {
    const product = await Product.findOne({ name: r.product });
    if (!product) continue;
    await Feedback.create({
      product: product._id,
      name: r.name,
      email: `${slugify(r.name)}@example.com`,
      rating: r.rating,
      message: r.message,
      isApproved: true,
      isFeatured: r.featured,
    });
  }
  await setSetting('shipping_charge', 250);
  console.log(`Demo data created: ${await Category.countDocuments()} categories, ${await Product.countDocuments()} products, ${REVIEWS.length} reviews.`);
}

try {
  await connectDB();
  await seedAdmin();
  if (process.argv.includes('--demo')) await seedDemo();
} catch (err) {
  console.error(`Seeding failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}

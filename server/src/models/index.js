import mongoose from 'mongoose';
import { schemaOptions, subSchemaOptions } from './plugins.js';

const { Schema, model } = mongoose;
const ObjectId = Schema.Types.ObjectId;

/* ---------- Admin user ---------- */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
  },
  schemaOptions,
);
export const User = model('User', userSchema);

/* ---------- Catalogue ---------- */
const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, default: null },
  },
  schemaOptions,
);
categorySchema.virtual('subcategories', {
  ref: 'Subcategory',
  localField: '_id',
  foreignField: 'category',
});
export const Category = model('Category', categorySchema);

const subcategorySchema = new Schema(
  {
    category: { type: ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, default: null },
  },
  schemaOptions,
);
export const Subcategory = model('Subcategory', subcategorySchema);

const imageSchema = new Schema(
  { path: { type: String, required: true }, isPrimary: { type: Boolean, default: false } },
  subSchemaOptions,
);
const sizeSchema = new Schema(
  { size: { type: String, required: true, trim: true }, details: { type: String, default: null } },
  subSchemaOptions,
);
const colorSchema = new Schema(
  { name: { type: String, required: true, trim: true }, colorCode: { type: String, default: null } },
  subSchemaOptions,
);

const productSchema = new Schema(
  {
    subcategory: { type: ObjectId, ref: 'Subcategory', required: true, index: true },
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    isOnSale: { type: Boolean, default: false },
    salePercentage: { type: Number, default: null, min: 1, max: 100 },
    isFeatured: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    hasSizes: { type: Boolean, default: false },
    hasColors: { type: Boolean, default: false },
    images: { type: [imageSchema], default: [] },
    sizes: { type: [sizeSchema], default: [] },
    colors: { type: [colorSchema], default: [] },
  },
  schemaOptions,
);
productSchema.virtual('salePrice').get(function salePrice() {
  if (!this.isOnSale || !this.salePercentage) return this.price;
  return Math.round((this.price - (this.price * this.salePercentage) / 100) * 100) / 100;
});
productSchema.index({ createdAt: -1 });
export const Product = model('Product', productSchema);

/* ---------- Customer content ---------- */
const feedbackSchema = new Schema(
  {
    product: { type: ObjectId, ref: 'Product', required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, default: null },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, required: true },
    isApproved: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
  },
  schemaOptions,
);
export const Feedback = model('Feedback', feedbackSchema);

const subscriberSchema = new Schema(
  { email: { type: String, required: true, unique: true, lowercase: true, trim: true } },
  schemaOptions,
);
export const Subscriber = model('Subscriber', subscriberSchema);

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    subject: { type: String, default: null },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  schemaOptions,
);
export const ContactMessage = model('ContactMessage', contactMessageSchema);

/* ---------- Orders ---------- */
const orderItemSchema = new Schema(
  {
    product: { type: ObjectId, ref: 'Product', default: null },
    productName: { type: String, required: true },
    size: { type: String, default: null },
    color: { type: String, default: null },
    price: { type: Number, required: true },
    originalPrice: { type: Number, default: null },
    discountPercentage: { type: Number, default: null },
    quantity: { type: Number, required: true, min: 1 },
  },
  subSchemaOptions,
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true },
    country: { type: String, default: 'Pakistan' },
    address: { type: String, required: true },
    town: { type: String, required: true },
    zipCode: { type: String, required: true },
    phone: { type: String, required: true },
    comment: { type: String, default: null },
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentMethod: { type: String, default: 'cod' },
    paymentStatus: { type: String, default: 'pending' },
    orderStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    isShippingDifferent: { type: Boolean, default: false },
    shippingFirstName: { type: String, default: null },
    shippingLastName: { type: String, default: null },
    shippingAddress: { type: String, default: null },
    shippingTown: { type: String, default: null },
    shippingZipCode: { type: String, default: null },
    shippingPhone: { type: String, default: null },
    items: { type: [orderItemSchema], default: [] },
  },
  schemaOptions,
);
orderSchema.index({ createdAt: -1 });
export const Order = model('Order', orderSchema);

/* ---------- Site content ---------- */
const settingSchema = new Schema(
  { key: { type: String, required: true, unique: true }, value: { type: Schema.Types.Mixed, default: null } },
  schemaOptions,
);
export const Setting = model('Setting', settingSchema);

const gallerySchema = new Schema(
  {
    imagePath: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  schemaOptions,
);
export const Gallery = model('Gallery', gallerySchema);

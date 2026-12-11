import mongoose from 'mongoose';

export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export const notFound = (what = 'Resource') => new HttpError(404, `${what} not found.`);

/** Throws a 422 error when `errors` (field -> message) is not empty. */
export function assertValid(errors) {
  const keys = Object.keys(errors);
  if (keys.length) throw new HttpError(422, errors[keys[0]], errors);
}

export const isObjectId = (v) => typeof v === 'string' && mongoose.isValidObjectId(v) && /^[a-f0-9]{24}$/i.test(v);

export function toBool(v) {
  return v === true || v === 'true' || v === '1' || v === 1 || v === 'on';
}

export function str(v) {
  if (v === undefined || v === null) return '';
  return String(v).trim();
}

export function nullableStr(v) {
  const s = str(v);
  return s === '' ? null : s;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (v) => EMAIL_RE.test(str(v)) && str(v).length <= 255;

export function slugify(text) {
  return String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-insensitive search that matches the start of a word ("red" finds "Red Dress", not "Embroidered"). */
export const wordStartRegex = (s) => new RegExp(`(^|[^a-z0-9])${escapeRegex(s)}`, 'i');

export const round2 = (n) => Math.round(Number(n) * 100) / 100;

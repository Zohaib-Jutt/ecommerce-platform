import { Setting } from '../models/index.js';

export async function getSetting(key, fallback = null) {
  const s = await Setting.findOne({ key }).lean();
  return s && s.value !== undefined && s.value !== null ? s.value : fallback;
}

export async function getSettings(keys) {
  const rows = await Setting.find({ key: { $in: keys } }).lean();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function setSetting(key, value) {
  await Setting.findOneAndUpdate({ key }, { value }, { upsert: true });
}

export async function getShippingCharge() {
  const v = Number(await getSetting('shipping_charge', 0));
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

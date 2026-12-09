export function money(n) {
  return `PKR ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function rupees(n) {
  return `Rs ${Math.round(Number(n || 0)).toLocaleString('en-US')}`;
}

/** URL for an uploaded file path saved in the database (e.g. "products/x.jpg"). */
export function uploadUrl(path) {
  return path ? `/uploads/${path}` : null;
}

export function formatDate(d, withTime = false) {
  if (!d) return '';
  const date = new Date(d);
  const opts = { month: 'short', day: '2-digit', year: 'numeric' };
  if (withTime) Object.assign(opts, { hour: '2-digit', minute: '2-digit' });
  return date.toLocaleString('en-US', opts);
}

/** "2026-12-08 14:05" style used in the admin tables. */
export function formatDateTime(d) {
  const date = new Date(d);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

export const truncate = (s, n) => (s && s.length > n ? `${s.slice(0, n)}...` : s || '');

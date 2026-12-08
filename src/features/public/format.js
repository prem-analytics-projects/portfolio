const parse = (d) => (typeof d === 'string' && d.length === 10 ? new Date(`${d}T00:00:00`) : new Date(d));
const MY = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });
const FULL = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'long', year: 'numeric' });

export const monthYear = (d) => (d ? MY.format(parse(d)) : '');
export const fullDate = (d) => (d ? FULL.format(parse(d)) : '');
export const dateRange = (start, end, current) =>
  [monthYear(start), current ? 'Present' : monthYear(end)].filter(Boolean).join(' to ');
export const readMinutes = (text) => Math.max(1, Math.round((String(text || '').split(/\s+/).length) / 200));
export const initialsOf = (name) => String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

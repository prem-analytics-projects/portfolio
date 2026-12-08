// Helpers that turn form values into the JSON the backend expects, and back.

export const slugify = (s) =>
  String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);

export function initialValues(fields, item, defaults = {}) {
  const v = {};
  fields.forEach((f) => {
    const raw = item ? item[f.name] : defaults[f.name];
    if (f.type === 'checkbox') v[f.name] = raw ?? (f.default ?? true);
    else v[f.name] = raw ?? f.default ?? '';
  });
  return v;
}

function convert(field, raw) {
  if (field.type === 'checkbox') return !!raw;
  if (raw === '' || raw === null || raw === undefined) return null;
  const numericSelect = field.type === 'select' && field.options?.some((o) => typeof o.value === 'number');
  if (field.type === 'number' || field.type === 'media' || field.lookup || numericSelect) {
    const n = Number(raw);
    return Number.isNaN(n) ? raw : n;
  }
  return typeof raw === 'string' ? raw.trim() : raw;
}

// values -> request body. `carry` copies untouched fields from the saved record (e.g. publishedAt).
export function toPayload(fields, values, { extra = {}, carry = [], item } = {}) {
  const body = { ...extra };
  fields.forEach((f) => { body[f.name] = convert(f, values[f.name]); });
  carry.forEach((k) => { if (item && item[k] !== undefined) body[k] = item[k]; });
  return body;
}

// First missing required field -> { name: message }
export function requiredErrors(fields, values) {
  const errs = {};
  fields.forEach((f) => {
    if (!f.required || f.type === 'checkbox') return;
    const v = values[f.name];
    if (v === '' || v === null || v === undefined || (typeof v === 'string' && !v.trim())) {
      errs[f.name] = `${f.label} is required`;
    }
  });
  return errs;
}

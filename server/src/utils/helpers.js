// Copy only the allowed keys from the request body (prevents users from setting fields like `role`)
export function pick(source, keys) {
  const out = {};
  for (const key of keys) {
    if (source?.[key] !== undefined) out[key] = source[key];
  }
  return out;
}

// Make user input safe to use inside a RegExp search
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Case-insensitive "contains" filter for search boxes
export function searchRegex(text) {
  return { $regex: escapeRegex(text), $options: 'i' };
}

export function isObjectId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

// "Data Structures & Algorithms" -> "data-structures-and-algorithms"
export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ?page=2&limit=10  ->  { page: 2, limit: 10, skip: 10 }
export function getPagination(query, defaultLimit = 10, maxLimit = 50) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
}

export function paginated(items, total, { page, limit }) {
  return { items, total, page, pages: Math.max(Math.ceil(total / limit), 1) };
}

// Small pure helpers for the shortlist and share links.

// "a,b,a,,c" -> ["a","b","c"] (trimmed, de-duplicated, capped)
export const parseIds = (value, limit = 50) =>
  [...new Set(String(value || "").split(",").map((s) => s.trim()).filter(Boolean))].slice(0, limit);

// origin "https://x.github.io", base "/IndiWheels/" -> https://x.github.io/IndiWheels/shortlist?cars=a,b
export const buildShareUrl = (origin, base, ids) =>
  `${origin}${base}shortlist?cars=${ids.map(encodeURIComponent).join(",")}`;

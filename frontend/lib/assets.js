/*
 * Every picture's address is built here.
 * ASSET_BASE: leave empty to serve from this site, or set NEXT_PUBLIC_ASSET_BASE to an outside
 * image host (e.g. https://cdn.example.com). That host must send "Access-Control-Allow-Origin: *",
 * otherwise the cover maker and the phone opening can't read the pictures.
 * ?v= is a fingerprint of the files (next.config.mjs), so browsers may keep them for a year
 * and still fetch a new copy as soon as a picture changes.
 */
export const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE || '';
const V = process.env.NEXT_PUBLIC_ASSET_V;

export const asset = (file) => `${ASSET_BASE}/assets/${file}?v=${V}`;

// Photos come in three widths: name-480.webp, name-800.webp and name.webp (up to 1100).
export const photo = (name, width) => asset(`photos/${name}${width ? `-${width}` : ''}.webp`);

// img props that let the browser pick the smallest width that looks sharp. `sizes` = how wide it is shown.
export const photoSet = (name, sizes) => ({
  src: photo(name, 800),
  srcSet: `${photo(name, 480)} 480w, ${photo(name, 800)} 800w, ${photo(name)} 1100w`,
  sizes,
});

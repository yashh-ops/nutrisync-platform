import { useState, useSyncExternalStore } from 'react';

// Where a picture comes from, in this order:
//   1. Cloudinary: the picture an admin uploaded in the admin panel (the API sends its address as `image`).
//   2. Local file: public/images/<folder>/<slug>.jpg, added by hand and committed with the project.
//   3. Nothing: the card simply has no picture area.
// An uploaded picture wins over the local file, so replacing a picture in the admin panel always takes effect.

// Asks Cloudinary for a resized, compressed copy (right size, modern format) instead of the full original, which
// keeps pages fast. Any other https address is used as it is.
export function cdn(url, { width, height } = {}) {
  if (typeof url !== 'string' || !/^https:\/\//i.test(url)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'res.cloudinary.com' || !parsed.pathname.includes('/image/upload/')) return url;
    const steps = ['f_auto', 'q_auto', width && `w_${width}`, height && `h_${height}`, (width || height) && 'c_fill', (width || height) && 'g_auto'].filter(Boolean).join(',');
    return url.replace('/image/upload/', `/image/upload/${steps}/`);
  } catch {
    return null;
  }
}

// ---- local pictures -------------------------------------------------------------------------------------------
// /images/manifest.json is built by vite.config.js and lists the files that really exist, for example
// { "foods/roti-whole-wheat-chapati": "/images/foods/roti-whole-wheat-chapati.jpg" }. It is fetched once.
let manifest = null;
let started = false;
const listeners = new Set();

function loadManifest() {
  if (started) return;
  started = true;
  fetch('/images/manifest.json', { cache: 'no-cache' })
    .then((response) => (response.ok && /json/i.test(response.headers.get('content-type') ?? '') ? response.json() : {}))
    .catch(() => ({}))
    .then((list) => {
      manifest = list && typeof list === 'object' ? list : {};
      listeners.forEach((notify) => notify());
    });
}

function subscribe(notify) {
  listeners.add(notify);
  loadManifest();
  return () => listeners.delete(notify);
}

export const useLocalImages = () => useSyncExternalStore(subscribe, () => manifest, () => null);

// The local file for one item, or null. `kind` is the folder (foods, recipes, exercises, workout-plans,
// meal-plan-templates, content) and `slug` the item's slug.
export function localImage(list, kind, slug) {
  if (!list || !kind || !slug) return null;
  return list[`${kind}/${String(slug).toLowerCase()}`] ?? null;
}

// Several slugs at once (for example the foods in a meal): the first one that has a local file.
export function firstLocalImage(list, kind, slugs = []) {
  for (const slug of slugs) {
    const found = localImage(list, kind, slug);
    if (found) return found;
  }
  return null;
}

// The address to show for one item, and what to call when it fails to load (then the next source is tried).
export function useImageUrl({ src, kind, slug, slugs, width, height } = {}) {
  const list = useLocalImages();
  const [failed, setFailed] = useState([]);
  const candidates = [cdn(src, { width, height }), slugs ? firstLocalImage(list, kind, slugs) : localImage(list, kind, slug)].filter(Boolean);
  const url = candidates.find((u) => !failed.includes(u)) ?? null;
  const onError = () => setFailed((previous) => (previous.includes(url) ? previous : [...previous, url]));
  return { url, onError };
}

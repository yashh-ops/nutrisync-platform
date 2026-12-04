// Images are served by Cloudinary. This asks Cloudinary for a resized, compressed copy (right size, modern format)
// instead of the full original, which keeps pages fast. Any other https address is used as it is.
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

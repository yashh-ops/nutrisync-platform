import { useState } from 'react';
import { useImageUrl } from '../../utils/images.js';

// A picture with a fixed shape, so the page never jumps while it loads. Until the picture arrives there is a soft
// sweep; then it fades in. On desktop it eases in slightly when its card (a `group`) is hovered. With no picture, or
// if it fails to load, it renders nothing, so a card simply has no picture area instead of an empty box.
//
// Where the picture comes from (see utils/images.js): the uploaded (Cloudinary) picture in `src` first, then the local
// file public/images/<kind>/<slug>.jpg, then nothing. Pass `kind` and `slug` so the local file can be found.
// `fallback` is a picture that ships with the app (for example the photograph for a whole food category). It is shown
// only when the item has neither an uploaded nor a local picture of its own.
export function Thumb({ src, kind, slug, slugs, width = 640, ratio = 'aspect-[4/3]', className = '', eager = false, fallback = null }) {
  const { url: own, onError } = useImageUrl({ src, kind, slug, slugs, width });
  const [loadedUrl, setLoadedUrl] = useState(null);
  const url = own ?? fallback;
  if (!url) return null;
  const loaded = loadedUrl === url;
  return (
    <div className={`relative overflow-hidden bg-brand-100 ${ratio} ${className}`}>
      {!loaded && <div aria-hidden="true" className="absolute inset-0 animate-shimmer bg-[linear-gradient(90deg,#DDE5D8_0%,#EEF1E8_50%,#DDE5D8_100%)] bg-[length:200%_100%]" />}
      <img
        key={url}
        src={url}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoadedUrl(url)}
        onError={own ? onError : undefined}
        className={`h-full w-full object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.04] motion-reduce:transition-none ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}

import { useState } from 'react';
import { cdn } from '../../utils/images.js';

// A picture with a fixed shape. With no picture (or if it fails to load) it shows a quiet tinted block with the
// first letter, so lists keep their rhythm and never show a broken-image icon.
export function Thumb({ src, label = '', width = 640, ratio = 'aspect-[4/3]', className = '', eager = false }) {
  const [failed, setFailed] = useState(false);
  const url = failed ? null : cdn(src, { width });
  return (
    <div className={`relative overflow-hidden bg-brand-100 ${ratio} ${className}`}>
      {url ? (
        <img src={url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center font-display text-4xl font-semibold text-brand-700/40">
          {label.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

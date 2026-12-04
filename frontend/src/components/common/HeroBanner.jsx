import { useImageUrl } from '../../utils/images.js';
import { SafeLink } from './SafeLink.jsx';

// The big banner at the top of the landing page (size "lg") and of the dashboard (size "md"). Text, link and picture all
// come from the admin Content page. Without a picture it is a plain deep-green panel, which already reads as finished.
// `localName` is the file name (without extension) in public/images/content/ used when the hero has no uploaded
// picture: hero-landing or hero-dashboard.
export function HeroBanner({ hero, as: Heading = 'h2', eyebrow, size = 'md', localName, className = '' }) {
  const { url, onError } = useImageUrl({ src: hero?.image, kind: 'content', slug: localName, width: size === 'lg' ? 1800 : 1400 });
  if (!hero?.title) return null;
  const tall = size === 'lg' ? 'min-h-[22rem] sm:min-h-[28rem]' : 'min-h-[13rem] sm:min-h-[15rem]';
  return (
    <section
      aria-label={hero.title}
      className={`relative isolate flex items-end overflow-hidden rounded-2xl text-white ${tall} ${url ? 'bg-brand-900' : 'bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600'} ${className}`}
    >
      {url && <img src={url} alt="" loading="eager" decoding="async" onError={onError} className="absolute inset-0 -z-20 h-full w-full object-cover" />}
      {url && <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-900/90 via-brand-900/45 to-brand-900/5 sm:bg-gradient-to-r sm:from-brand-900/85 sm:via-brand-900/45 sm:to-transparent" />}
      <div className="max-w-xl px-6 py-8 sm:px-10 sm:py-12">
        {eyebrow && <p className="text-sm font-medium text-white/80">{eyebrow}</p>}
        <Heading className={`mt-1 font-display font-semibold leading-[1.08] ${size === 'lg' ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-4xl'}`}>{hero.title}</Heading>
        {hero.body && <p className={`mt-3 text-white/85 ${size === 'lg' ? 'text-base sm:text-lg' : 'text-base'}`}>{hero.body}</p>}
        {hero.link && (
          <SafeLink to={hero.link.url} className="mt-6 inline-flex items-center rounded-lg bg-card px-5 py-2.5 text-sm font-semibold text-brand-900 hover:bg-brand-50">
            {hero.link.label}
          </SafeLink>
        )}
      </div>
    </section>
  );
}

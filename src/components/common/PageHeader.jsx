// Page titles. The tone changes with what the page is for, so the app does not open every screen the same way:
//   plain   - large serif title on the page background (browsing: foods, exercises)
//   band    - a soft sage panel (recipes, meal planning)
//   inverse - a deep-green panel, for the energetic pages (workouts)
//   compact - a smaller title for working pages (diary, progress)
// With an `image`, band and inverse become editorial banners: the photograph sits on the right (below the text on
// phones) and fades into the panel. `imagePosition` is a CSS object-position such as "50% 30%".
const TONES = {
  plain: { wrap: 'mb-6', title: 'text-4xl sm:text-5xl text-ink', text: 'text-muted', eyebrow: 'text-muted' },
  band: { wrap: 'mb-6 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-6 sm:px-8 sm:py-8', title: 'text-3xl sm:text-4xl text-brand-900', text: 'text-brand-800/80', eyebrow: 'text-brand-700' },
  inverse: { wrap: 'mb-6 rounded-2xl bg-brand-900 px-5 py-6 text-cream sm:px-8 sm:py-9', title: 'text-3xl sm:text-4xl text-cream', text: 'text-cream/85', eyebrow: 'text-cream/75' },
  compact: { wrap: 'mb-5', title: 'text-3xl text-ink', text: 'text-muted', eyebrow: 'text-muted' },
};

export function PageHeader({ eyebrow, title, description, tone = 'plain', image, imagePosition, children, className = '' }) {
  if (image && (tone === 'band' || tone === 'inverse')) {
    return (
      <header className={`ed-page animate-rise mb-6 ${tone === 'inverse' ? 'ed-page--deep' : 'ed-page--light'} ${className}`}>
        <div className="ed-page__photo" aria-hidden="true"><img src={image} alt="" loading="eager" decoding="async" style={imagePosition ? { '--ed-pos': imagePosition } : undefined} /></div>
        <div className="ed-page__body">
          {eyebrow && <p className="ed-page__eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {description && <p className="ed-page__text">{description}</p>}
          {children && <div className="ed-page__extra">{children}</div>}
        </div>
      </header>
    );
  }
  const t = TONES[tone];
  return (
    <header className={`animate-rise ${t.wrap} ${className}`}>
      {eyebrow && <p className={`text-sm font-medium ${t.eyebrow}`}>{eyebrow}</p>}
      <h1 className={`${eyebrow ? 'mt-1' : ''} leading-[1.1] ${t.title}`}>{title}</h1>
      {description && <p className={`mt-2 max-w-xl text-base leading-relaxed ${t.text}`}>{description}</p>}
      {children && <div className="mt-4">{children}</div>}
    </header>
  );
}

import { Link } from 'react-router-dom';
import { Logo } from '../../components/common/Logo.jsx';
import { UI_IMAGES } from '../../constants/uiImages.js';
import { usePublicContent } from '../../hooks/usePublicContent.js';
import { useImageUrl } from '../../utils/images.js';

// Sign in and register. On a large screen the left half is a deep-green panel with the landing photograph (the one an
// admin set for the hero, otherwise the dumbbell picture); on a phone the form simply comes first, under a small wordmark.
export default function AuthCard({ title, subtitle, footerText, footerLink, footerLabel, children }) {
  const { content } = usePublicContent();
  const { url: picture, onError } = useImageUrl({ src: content?.hero?.landing?.image, kind: 'content', slug: 'hero-landing', width: 1400 });
  return (
    <main className="grid grid-cols-1 min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="ed-auth hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="ed-auth__photo" aria-hidden="true"><img src={picture ?? UI_IMAGES.heroDumbbell} alt="" onError={picture ? onError : undefined} /></div>
        <Link to="/" aria-label="NutriSync home"><Logo tone="light" /></Link>
        <div className="max-w-md animate-rise">
          <p className="font-display text-5xl font-normal leading-[1.06] tracking-tight">Food, water and training in one daily log.</p>
          <p className="mt-4 text-cream/80">Targets are estimates from your own details, and you can change every one of them.</p>
        </div>
      </aside>

      <section className="flex flex-col justify-center px-5 py-10 sm:px-12">
        <Link to="/" aria-label="NutriSync home" className="lg:hidden"><Logo /></Link>
        <div className="mx-auto mt-8 w-full max-w-sm animate-rise lg:mt-0">
          <h1 className="font-display text-4xl font-normal text-ink sm:text-5xl">{title}</h1>
          <p className="mt-2 text-base text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-sm text-muted">
            {footerText}{' '}
            <Link to={footerLink} className="font-semibold text-brand-700 underline underline-offset-2">{footerLabel}</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

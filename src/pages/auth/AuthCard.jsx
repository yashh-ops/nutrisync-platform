import { Link } from 'react-router-dom';
import { Logo } from '../../components/common/Logo.jsx';
import { usePublicContent } from '../../hooks/usePublicContent.js';
import { useImageUrl } from '../../utils/images.js';

// Sign in and register. On a large screen the left half is a deep-green panel (with the landing hero picture behind
// it when an admin has added one); on a phone the form simply comes first, under a small wordmark.
export default function AuthCard({ title, subtitle, footerText, footerLink, footerLabel, children }) {
  const { content } = usePublicContent();
  const { url: picture, onError } = useImageUrl({ src: content?.hero?.landing?.image, kind: 'content', slug: 'hero-landing', width: 1400 });
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        {picture && <img src={picture} alt="" onError={onError} className="absolute inset-0 -z-20 h-full w-full object-cover" />}
        {picture && <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-900/90 via-brand-900/50 to-brand-900/20" />}
        <Link to="/" aria-label="NutriSync home"><Logo className="!text-white" /></Link>
        <div className="max-w-md animate-rise">
          <p className="font-display text-4xl font-medium leading-tight">Food, water and training in one daily log.</p>
          <p className="mt-4 text-white/80">Targets are estimates from your own details, and you can change every one of them.</p>
        </div>
      </aside>

      <section className="flex flex-col justify-center px-5 py-10 sm:px-12">
        <Link to="/" aria-label="NutriSync home" className="lg:hidden"><Logo /></Link>
        <div className="mx-auto mt-8 w-full max-w-sm animate-rise lg:mt-0">
          <h1 className="text-4xl text-ink">{title}</h1>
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

import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../../components/common/Logo.jsx';
import { SafeLink } from '../../components/common/SafeLink.jsx';
import SiteBottomNav from '../../components/layout/SiteBottomNav.jsx';
import { UI_IMAGES } from '../../constants/uiImages.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useCountUp } from '../../hooks/useCountUp.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { usePublicContent } from '../../hooks/usePublicContent.js';
import { usePublicCounts } from '../../hooks/usePublicCounts.js';
import { usePublicSettings } from '../../hooks/usePublicSettings.js';
import { useImageUrl } from '../../utils/images.js';

// The three big areas of the app, each with a photograph. Every line describes a screen that exists.
const AREAS = [
  { to: '/foods', title: 'Food diary', image: UI_IMAGES.smoothie, text: 'Search Indian and international foods, pick a serving, and see calories and macros for each meal and for the day.' },
  { to: '/workouts', title: 'Workouts', image: UI_IMAGES.stretch, text: 'Follow a published programme or build your own, then log sets, reps, weights and time as you train.' },
  { to: '/recipes', title: 'Recipes and meal plans', image: UI_IMAGES.bowl, text: 'Recipes from kitchens around the world, filtered to your diet: veg, non-veg, egg or vegan. Scale them, plan a week, and get one shopping list.' },
];
const ALSO = [
  ['Water', 'Set a daily target and add amounts in ml or fl oz.'],
  ['Goals and progress', 'Weight, measurements and weekly goals are charted from what you enter. Nothing is filled in for you.'],
];

const linkClass = 'underline underline-offset-4 decoration-line hover:decoration-brand-700';

// One real figure from the library, counted up once when it appears.
function Fact({ value, label, to }) {
  const shown = useCountUp(value, 1100);
  return <li><Link to={to}><strong>{shown.toLocaleString()}</strong><span>{label}</span></Link></li>;
}

// Try the product before signing up: type a food, see its calories. Opens the real food list with that search.
function FoodSearch() {
  const navigate = useNavigate();
  const [text, setText] = useState('');
  function submit(event) {
    event.preventDefault();
    const q = text.trim();
    navigate(q ? `/foods?q=${encodeURIComponent(q)}` : '/foods');
  }
  return (
    <form onSubmit={submit} role="search" className="mt-6 max-w-2xl">
      <label htmlFor="home-search" className="sr-only">Look up a food</label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="home-search" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Look up a food, for example paneer, dosa or banana"
          className="w-full rounded-2xl border border-line bg-card py-3.5 pl-12 pr-28 text-base text-ink shadow-soft placeholder:text-muted/70 focus:border-brand-600" />
        <button type="submit" className="absolute right-1.5 top-1/2 min-h-[44px] -translate-y-1/2 rounded-xl bg-brand-700 px-5 text-sm font-semibold text-white hover:bg-brand-900 active:scale-95">Search</button>
      </div>
    </form>
  );
}

// Public landing page. The hero follows the dark forest-green panel in the design reference; the text, link and picture
// can still be managed by an admin (Content > Hero banners). See docs/UI_NOTES.md.
export default function HomePage() {
  const { user } = useAuth();
  const { settings } = usePublicSettings();
  const canRegister = settings?.registrationOpen !== false;
  const { content } = usePublicContent();
  usePageMeta(content?.seo?.home);
  const banners = content?.banners ?? [];
  const announcements = content?.announcements ?? [];
  const headerLinks = content?.navigation?.header ?? [];
  const footerLinks = content?.navigation?.footer ?? [];
  const sections = (content?.sections ?? []).filter((x) => x.page === 'home');
  const faqs = content?.faqs ?? [];
  const counts = usePublicCounts();

  const managed = content?.hero?.landing;
  const { url: managedPhoto, onError: photoFailed } = useImageUrl({ src: managed?.image, kind: 'content', slug: 'hero-landing', width: 1400 });
  const photo = managedPhoto ?? UI_IMAGES.heroDumbbell;

  // Primary button: the dashboard for people who are signed in, the admin's own link if there is one, otherwise "Explore".
  const explore = { anchor: '#inside', label: 'Explore NutriSync' };
  const primary = user ? { url: '/dashboard', label: 'Open your dashboard' } : managed?.link ?? explore;
  const secondary = user ? explore : canRegister && primary.url !== '/register' ? { url: '/register', label: 'Create your account' } : primary !== explore ? explore : null;
  const button = (b, kind) => {
    const cls = `ed-btn ed-btn--${kind}`;
    if (b.anchor) return <a href={b.anchor} className={cls}>{b.label}</a>;
    return <SafeLink to={b.url} className={cls}>{b.label}{kind === 'solid' && <ArrowRight className="h-4 w-4" aria-hidden="true" />}</SafeLink>;
  };

  return (
    <div>
      {banners.map((b) => (
        <div key={b.id} role="status" className="border-b border-brand-200 bg-brand-100 px-4 py-2.5 text-center text-sm text-brand-900">
          <span className="font-semibold">{b.title}.</span>
          {b.body && <span> {b.body}</span>}
          {b.link && <> <SafeLink to={b.link.url} className="font-semibold underline underline-offset-2">{b.link.label}</SafeLink></>}
        </div>
      ))}

      <section className="ed-hero" aria-label="NutriSync">
        <div className="ed-hero__photo" aria-hidden="true"><img src={photo} alt="" loading="eager" decoding="async" onError={managedPhoto ? photoFailed : undefined} /></div>
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="ed-hero__inner">
            <div>
              <header className="ed-hero__nav">
                <Link to="/" aria-label="NutriSync home"><Logo tone="light" /></Link>
                <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
                  <Link to="/foods">Foods</Link>
                  {headerLinks.map((l) => <SafeLink key={l.id} to={l.url} className="hidden sm:inline-block">{l.label}</SafeLink>)}
                  {user ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Sign in</Link>}
                </nav>
              </header>
              <div className="ed-hero__copy">
                <h1>{managed?.title ?? <><span className="block">Build healthier habits.</span> <span className="block">Become stronger every day.</span></>}</h1>
                <p className="ed-hero__text">{managed ? managed.body : 'Your nutrition, workouts and daily progress — thoughtfully connected in one place.'}</p>
                <div className="ed-hero__cta">
                  {button(primary, 'solid')}
                  {secondary && button(secondary, 'line')}
                </div>
              </div>
            </div>
            {counts && (
              <ul className="ed-hero__facts" aria-label="What is in the library">
                <Fact value={counts.foods} label="foods with nutrition" to="/foods" />
                <Fact value={counts.recipes} label="recipes" to="/recipes" />
                <Fact value={counts.exercises} label="exercises explained" to="/exercises" />
                <Fact value={counts.plans} label="workout plans" to="/workouts" />
              </ul>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <main>
          <section className="py-12 md:py-16">
            <h2 className="max-w-2xl font-display text-3xl font-normal leading-tight text-brand-900 sm:text-4xl">Start with what you eat</h2>
            <p className="mt-3 max-w-xl text-base text-ink/80">Look up any food to see its calories and macros. No account needed.</p>
            <FoodSearch />
          </section>

          <section id="inside" aria-labelledby="inside-title" className="scroll-mt-6 border-t border-line py-12 md:py-16">
            <h2 id="inside-title" className="max-w-2xl font-display text-3xl font-normal leading-tight text-brand-900 sm:text-4xl">A daily log for food, water and training</h2>
            <p className="mt-4 max-w-2xl text-lg text-ink/80">
              Record what you eat and drink, follow a workout plan, and compare each day with targets worked out from your own age, size and activity.
              The targets are estimates, and you can change any of them.
            </p>
            <ul className="mt-9 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-3">
              {AREAS.map((a) => (
                <li key={a.to}>
                  <Link to={a.to} className="group block">
                    <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-brand-100">
                      <img src={a.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-normal text-ink group-hover:text-brand-700">{a.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{a.text}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <dl className="mt-12 grid grid-cols-1 gap-x-10 border-t-2 border-brand-800 sm:grid-cols-2">
              {ALSO.map(([term, text]) => (
                <div key={term} className="border-b border-line py-4 sm:border-b-0">
                  <dt className="text-sm font-semibold text-ink">{term}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
            {!user && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link to="/foods" className={`text-base font-medium text-brand-800 ${linkClass}`}>Browse the food list</Link>
                <Link to="/recipes" className={`text-base font-medium text-brand-800 ${linkClass}`}>See recipes</Link>
              </div>
            )}
          </section>

          {announcements.length > 0 && (
            <section aria-labelledby="news-title" className="border-t-2 border-brand-800 py-10">
              <h2 id="news-title" className="font-display text-2xl font-normal text-ink">Recent changes</h2>
              <ul className="mt-6 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
                {announcements.map((a) => (
                  <li key={a.id}>
                    <h3 className="text-base font-semibold text-ink">{a.title}</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">{a.body}</p>
                    {a.link && <SafeLink to={a.link.url} className={`mt-2 inline-block text-sm font-medium text-brand-800 ${linkClass}`}>{a.link.label}</SafeLink>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {sections.length > 0 && (
            <div className="grid grid-cols-1 gap-x-10 gap-y-10 border-t border-line py-10 sm:grid-cols-2">
              {sections.map((x) => (
                <section key={x.id}>
                  <h2 className="font-display text-xl font-normal text-ink">{x.title}</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{x.body}</p>
                  {x.link && <SafeLink to={x.link.url} className={`mt-2 inline-block text-sm font-medium text-brand-800 ${linkClass}`}>{x.link.label}</SafeLink>}
                </section>
              ))}
            </div>
          )}

          {faqs.length > 0 && (
            <section aria-labelledby="faq-title" className="border-t border-line py-10">
              <h2 id="faq-title" className="font-display text-2xl font-normal text-ink">Questions</h2>
              <div className="mt-4 max-w-3xl divide-y divide-line border-y border-line">
                {faqs.map((f) => (
                  <details key={f.id} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-base font-medium text-ink [&::-webkit-details-marker]:hidden">
                      {f.question}
                      <span aria-hidden="true" className="select-none text-muted group-open:hidden">+</span>
                      <span aria-hidden="true" className="hidden select-none text-muted group-open:inline">&minus;</span>
                    </summary>
                    <p className="mt-2 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-muted">{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </main>

        <footer className="mt-6 border-t border-line pb-24 pt-8 text-sm text-muted md:pb-8">
          {footerLinks.length > 0 && (
            <nav aria-label="Footer" className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
              {footerLinks.map((l) => <SafeLink key={l.id} to={l.url} className={`text-ink ${linkClass}`}>{l.label}</SafeLink>)}
            </nav>
          )}
          <p className="max-w-2xl">Calorie and nutrient targets are estimates for general guidance. NutriSync does not diagnose conditions or replace advice from a doctor or dietitian.</p>
        </footer>
      </div>
      <SiteBottomNav />
    </div>
  );
}

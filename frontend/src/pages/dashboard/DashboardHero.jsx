import { ArrowRight, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeLink } from '../../components/common/SafeLink.jsx';
import { UI_IMAGES } from '../../constants/uiImages.js';
import { useImageUrl } from '../../utils/images.js';

// The banner at the top of the dashboard: greeting, one headline worked out from today's real numbers (or the one an
// admin wrote in Content > Hero banners), one button, and a photograph. The streak chip only appears from 2 days.
export default function DashboardHero({ greeting, first, dateLine, hero, streak }) {
  const { url, onError } = useImageUrl({ src: hero?.image, kind: 'content', slug: 'hero-dashboard', width: 1400 });
  return (
    <section aria-label="Today" className={`ed-studio animate-rise ${streak >= 2 ? 'ed-studio--streak' : ''}`}>
      <div className="ed-studio__photo" aria-hidden="true"><img src={url ?? UI_IMAGES.studio} alt="" loading="eager" decoding="async" onError={url ? onError : undefined} /></div>
      {streak >= 2 && (
        <Link to="/diary" className="ed-studio__streak" aria-label={`${streak} days in a row with food logged. Open your diary`}>
          <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Logging streak</span>
          <strong>{streak} days</strong>
        </Link>
      )}
      <div className="ed-studio__body">
        <h1>{greeting}, {first}</h1>
        <p className="ed-studio__date">{dateLine}</p>
        {hero && (
          <>
            <h2>{hero.title}</h2>
            {hero.body && <p className="ed-studio__text">{hero.body}</p>}
            {hero.link && <SafeLink to={hero.link.url} className="ed-studio__cta">{hero.link.label}<ArrowRight className="h-4 w-4" aria-hidden="true" /></SafeLink>}
          </>
        )}
      </div>
    </section>
  );
}

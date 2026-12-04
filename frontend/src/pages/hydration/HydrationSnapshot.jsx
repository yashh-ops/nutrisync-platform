import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { ProgressBar } from '../../components/ui/ProgressBar.jsx';
import { UI_IMAGES } from '../../constants/uiImages.js';
import { notifyDataChanged, useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { addWater, getHydrationDay } from '../../services/hydrationService.js';
import { localDateKey } from '../../utils/dates.js';
import { formatVolume, mlToUnit } from '../../utils/units.js';

// Today's water for the dashboard, on the deep-green card from the design reference. Real saved entries only.
export default function HydrationSnapshot() {
  const { user } = useAuth();
  const unit = user.preferences?.volumeUnit ?? 'ml';
  const { data, error, loading, reload } = useAsync(() => getHydrationDay(localDateKey()), []);
  const [adding, setAdding] = useState(0);

  async function add(ml) {
    setAdding(ml);
    try {
      await addWater(localDateKey(), ml);
      notifyDataChanged();
      toast.success(`Added ${formatVolume(ml, unit)} of water`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(0);
    }
  }

  return (
    <section aria-labelledby="hydration-heading" className="ed-water h-full p-5">
      <div className="ed-water__photo" aria-hidden="true"><img src={UI_IMAGES.glass} alt="" loading="lazy" decoding="async" /></div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="hydration-heading" className="font-display text-2xl font-normal text-cream">Water today</h2>
        <Link to="/hydration" className="text-sm font-medium text-cream/85 underline underline-offset-2 hover:text-white">Details</Link>
      </div>
      {loading && !data && <div role="status" aria-label="Loading water"><div className="mt-4 h-12 w-full animate-pulse rounded-lg bg-white/15" /></div>}
      {error && <p className="mt-3 text-sm text-cream">Could not load water. <button type="button" onClick={reload} className="font-semibold underline underline-offset-2">Try again</button></p>}
      {data && (
        <>
          <p className="mt-3 max-w-[70%] font-display text-4xl font-normal leading-none tabular text-cream">
            {mlToUnit(data.totalMl, unit).toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-cream/80">of {formatVolume(data.target.ml, unit)} today</p>
          <div className="mt-4 max-w-[70%]"><ProgressBar value={data.totalMl} max={data.target.ml} label="Water drunk today" over={data.progress.remainingMl < 0} tone="dark" /></div>
          <div className="mt-4 flex gap-2">
            {[250, 500].map((ml) => (
              <button key={ml} type="button" onClick={() => add(ml)} disabled={adding !== 0}
                className="min-h-[40px] flex-1 rounded-lg bg-cream px-3 text-sm font-semibold text-brand-900 transition-[background-color,transform] hover:bg-white active:scale-95 disabled:opacity-60">
                + {formatVolume(ml, unit)}
              </button>
            ))}
          </div>
          {data.entries.length === 0 && <p className="mt-3 text-sm text-cream/80">Nothing logged yet today.</p>}
        </>
      )}
    </section>
  );
}

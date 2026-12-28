import { DIET_CHIPS } from '../../utils/diet.js';
import TabRow from '../ui/TabRow.jsx';

// One quiet row: All, Veg, Non-veg, Egg, Vegan. `value` is the current choice, '' meaning everything.
export default function DietChips({ value, onChange, fromProfile = false, noun = 'foods', className = '' }) {
  return (
    <div className={className}>
      <TabRow label="Diet" options={DIET_CHIPS} value={value} onChange={onChange} />
      {fromProfile && <p className="mt-2 text-xs text-muted">Showing {noun} that fit your diet. Tap All to see everything.</p>}
    </div>
  );
}

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { addDays, formatDayLabel, isDateKey, localDateKey } from '../../utils/dates.js';

// Previous / next day, a date picker and a "Today" shortcut. `onChange` receives a YYYY-MM-DD string.
export default function DayNav({ date, onChange }) {
  const today = localDateKey();
  return (
    <nav aria-label="Choose a day" className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" onClick={() => onChange(addDays(date, -1))} aria-label="Previous day"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></Button>
      <p className="min-w-32 text-center text-sm font-semibold text-ink" aria-live="polite">{formatDayLabel(date)}</p>
      <Button variant="secondary" size="sm" onClick={() => onChange(addDays(date, 1))} aria-label="Next day"><ChevronRight className="h-4 w-4" aria-hidden="true" /></Button>
      <label className="ml-auto flex items-center gap-2 text-sm text-muted">
        <span className="sr-only sm:not-sr-only">Jump to</span>
        <input type="date" value={date} onChange={(e) => isDateKey(e.target.value) && onChange(e.target.value)} className="rounded-xl border border-line bg-card px-3 py-1.5 text-sm text-ink" />
      </label>
      {date !== today && <Button variant="ghost" size="sm" onClick={() => onChange(today)}>Today</Button>}
    </nav>
  );
}

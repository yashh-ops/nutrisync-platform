import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

// Secondary information tucked behind one heading (progressive disclosure). Open by default on large screens where there is
// room, closed on phones so the day's essentials stay above the fold.
export default function Disclosure({ title, summary, children }) {
  const [open, setOpen] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(min-width: 1024px)').matches);
  return (
    <section>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3 text-left shadow-soft transition-colors hover:bg-brand-50">
        <span><span className="block font-display text-xl font-normal text-ink">{title}</span>{summary && <span className="block text-sm text-muted">{summary}</span>}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="mt-5 animate-rise">{children}</div>}
    </section>
  );
}

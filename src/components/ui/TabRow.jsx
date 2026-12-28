// A quiet row of text choices with an underline on the current one. Used for the meal, diet and meal-type choices so
// they read as one calm line instead of a pile of pills. Scrolls sideways on narrow screens; every target is 44 px tall.
export default function TabRow({ options, value, onChange, label, className = '' }) {
  return (
    <div role="group" aria-label={label} className={`-mx-4 flex gap-6 overflow-x-auto border-b border-line px-4 scrollbar-none sm:mx-0 sm:px-0 ${className}`}>
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button key={o.value || 'all'} type="button" aria-pressed={active} onClick={() => onChange(o.value)}
            className={`-mb-px min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-0.5 text-sm transition-colors ${active ? 'border-brand-800 font-semibold text-ink' : 'border-transparent font-medium text-muted hover:text-ink'}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

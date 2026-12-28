import { CUISINE_FILTERS, SORT_OPTIONS } from '../../constants/foodOptions.js';
import FilterSheet, { sheetChip } from '../ui/FilterSheet.jsx';

// The secondary food filters (cuisine, category, sort) live in the shared sheet so the list is not buried under chips.
export default function FoodFilterSheet({ cuisine, category, sort, categories, onChange, ...sheet }) {
  return (
    <FilterSheet noun="foods" {...sheet}>
      <fieldset className="mt-4">
        <legend className="text-sm font-medium text-ink">Cuisine</legend>
        <div className="mt-2 flex flex-wrap gap-2">{CUISINE_FILTERS.map(({ value, label }) => <button key={value || 'all'} type="button" aria-pressed={cuisine === value} onClick={() => onChange('cuisine', value)} className={sheetChip(cuisine === value)}>{label}</button>)}</div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-ink">Category</legend>
        <div className="mt-2 flex flex-wrap gap-2">{[{ id: '', slug: '', name: 'All foods' }, ...(categories ?? [])].map((c) => <button key={c.id || 'all'} type="button" aria-pressed={category === c.slug} onClick={() => onChange('category', c.slug)} className={sheetChip(category === c.slug)}>{c.name}</button>)}</div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-ink">Sort by</legend>
        <div className="mt-2 flex flex-wrap gap-2">{SORT_OPTIONS.map(({ value, label }) => <button key={value} type="button" aria-pressed={sort === value} onClick={() => onChange('sort', value === 'name' ? '' : value)} className={sheetChip(sort === value)}>{label}</button>)}</div>
      </fieldset>
    </FilterSheet>
  );
}

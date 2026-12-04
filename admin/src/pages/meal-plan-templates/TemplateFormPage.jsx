import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ImageField } from '../../components/ui/ImageField.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { DIET_TAG_OPTIONS, STATUS_LABELS } from '../../constants/foodOptions.js';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { createMealPlanTemplate, getMealPlanTemplate, listRecipes, updateMealPlanTemplate } from '../../services/adminService.js';

const DAY_OPTIONS = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ value: String(d), label: `Day ${d}` }));
const MEAL_OPTIONS = MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] }));

// Search recipes and pick one. Draft recipes are listed too (and marked): a template can only be published once all are.
function RecipePicker({ onPick, disabled }) {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const { data, loading, error } = useAsync(() => (q.length >= 2 ? listRecipes({ q, limit: 8 }) : Promise.resolve(null)), [q]);
  return (
    <div>
      <label htmlFor="recipe-picker" className="mb-1.5 block text-sm font-medium text-ink">Recipe</label>
      <input id="recipe-picker" type="search" value={text} onChange={(e) => setText(e.target.value)} disabled={disabled} placeholder="Search recipes by name (at least 2 letters)" className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
      <div aria-live="polite">
        {q.length >= 2 && loading && !data && <p className="mt-2 text-sm text-muted">Searching...</p>}
        {error && <p className="mt-2 text-sm text-danger">{error.message}</p>}
        {data && data.items.length === 0 && <p className="mt-2 text-sm text-muted">No recipes match "{q}".</p>}
        {data && data.items.length > 0 && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-card">
            {data.items.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => { onPick(r); setText(''); }} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-brand-50">
                  <span className="text-ink">{r.name}</span>
                  <span className="text-xs text-muted">{r.nutritionPerServing.calories} kcal / serving{r.status === 'draft' ? ' · draft' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function TemplateForm({ template, items: initialItems, readOnly }) {
  const navigate = useNavigate();
  const [name, setName] = useState(template?.name ?? '');
  const [description, setDescription] = useState(template?.description ?? '');
  const [dietTags, setDietTags] = useState(template?.dietTags ?? []);
  const [items, setItems] = useState(initialItems ?? []);
  const [day, setDay] = useState('1');
  const [mealType, setMealType] = useState('lunch');
  const [servings, setServings] = useState('1');
  const [pick, setPick] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const toggleTag = (value) => setDietTags((tags) => (tags.includes(value) ? tags.filter((t) => t !== value) : [...tags, value]));

  function addItem() {
    const n = Number(servings);
    if (!pick) return setErrors((e) => ({ ...e, add: 'Search for a recipe and choose one.' }));
    if (!Number.isFinite(n) || n < 0.25 || n > 50) return setErrors((e) => ({ ...e, add: 'Servings must be from 0.25 to 50.' }));
    if (items.some((i) => i.day === Number(day) && i.mealType === mealType && i.recipeId === pick.id)) return setErrors((e) => ({ ...e, add: 'That recipe is already in this meal.' }));
    setItems((list) => [...list, { day: Number(day), mealType, recipeId: pick.id, recipeName: pick.name, servings: n }]);
    setPick(null);
    setErrors((e) => ({ ...e, add: undefined }));
  }

  async function save(event) {
    event.preventDefault();
    const found = {};
    if (name.trim().length < 2) found.name = 'Enter a name (at least 2 characters)';
    if (name.trim().length > 80) found.name = 'Use at most 80 characters';
    if (description.length > 500) found.description = 'Use at most 500 characters';
    setErrors(found);
    if (Object.keys(found).length) return;
    const body = {
      name: name.trim(), description: description.trim(), dietTags,
      items: items.map(({ day: d, mealType: m, recipeId, servings: s }) => ({ day: d, mealType: m, recipeId, servings: s })),
    };
    setSaving(true);
    try {
      if (template) {
        await updateMealPlanTemplate(template.id, body);
        toast.success('Template saved');
      } else {
        const created = await createMealPlanTemplate(body);
        toast.success('Template created as a draft');
        navigate(`/meal-plan-templates/${created.id}`, { replace: true });
      }
    } catch (error) {
      const fieldErrors = {};
      for (const d of error.details ?? []) fieldErrors[d.field] = d.message;
      setErrors(Object.keys(fieldErrors).length ? { ...fieldErrors, root: error.message } : { root: error.message, ...(error.code === 'TEMPLATE_EXISTS' ? { name: error.message } : {}) });
    } finally {
      setSaving(false);
    }
  }

  const byDay = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ day: d, items: items.filter((i) => i.day === d).sort((a, b) => MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType)) }));

  return (
    <form onSubmit={save} noValidate>
      <fieldset disabled={readOnly || saving} className="space-y-6">
        {errors.root && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root}</p>}
        <Card className="space-y-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
          <div>
            <label htmlFor="template-description" className="mb-1.5 block text-sm font-medium text-ink">Description (optional)</label>
            <textarea id="template-description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
            <p className="mt-1.5 text-xs text-muted">{description.length}/500</p>
            {errors.description && <p role="alert" className="text-xs text-danger">{errors.description}</p>}
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink">Diet tags</legend>
            <div className="flex flex-wrap gap-3">
              {DIET_TAG_OPTIONS.map((o) => (
                <label key={o.value} className="flex items-center gap-2 text-sm text-ink">
                  <input type="checkbox" checked={dietTags.includes(o.value)} onChange={() => toggleTag(o.value)} className="h-4 w-4 rounded border-line accent-brand-700" />{o.label}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted">Only tag a diet if every recipe in the template fits it.</p>
          </fieldset>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Add a meal</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <Select label="Day" value={day} onChange={(e) => setDay(e.target.value)} options={DAY_OPTIONS} />
            <Select label="Meal" value={mealType} onChange={(e) => setMealType(e.target.value)} options={MEAL_OPTIONS} />
            <Input label="Servings" type="number" step="any" inputMode="decimal" value={servings} onChange={(e) => setServings(e.target.value)} />
          </div>
          <RecipePicker disabled={readOnly} onPick={setPick} />
          {pick && <p className="text-sm text-ink">Chosen: <strong>{pick.name}</strong></p>}
          {errors.add && <p role="alert" className="text-xs text-danger">{errors.add}</p>}
          <Button variant="secondary" onClick={addItem}>Add to day {day}</Button>
        </Card>

        <Card className="p-0">
          <h2 className="px-5 pt-5 text-base font-semibold text-ink">The week ({items.length} meals)</h2>
          {items.length === 0 && <EmptyState title="No meals yet" description="Add at least one meal before publishing." />}
          <ul className="divide-y divide-line">
            {byDay.filter((d) => d.items.length > 0).map((d) => (
              <li key={d.day} className="px-5 py-3">
                <p className="text-sm font-semibold text-ink">Day {d.day}</p>
                <ul className="mt-1 space-y-1">
                  {d.items.map((i) => (
                    <li key={`${i.mealType}-${i.recipeId}`} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-ink">{MEAL_LABELS[i.mealType]}: {i.recipeName} <span className="text-muted">x {i.servings}</span></span>
                      <button type="button" aria-label={`Remove ${i.recipeName} from day ${d.day}`} disabled={readOnly} onClick={() => setItems((list) => list.filter((x) => x !== i))} className="rounded-full p-1.5 text-muted hover:bg-danger-soft hover:text-danger">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Card>

        {!readOnly && (
          <div className="flex justify-end gap-3">
            <Link to="/meal-plan-templates" className="inline-flex items-center rounded-lg border border-line bg-card px-5 py-2.5 text-sm font-semibold text-ink hover:bg-brand-50">Back</Link>
            <Button type="submit" loading={saving}>Save template</Button>
          </div>
        )}
      </fieldset>
    </form>
  );
}

export default function TemplateFormPage() {
  const { id } = useParams();
  const { can } = useAuth();
  const isNew = id === 'new';
  const { data, error, loading, reload } = useAsync(() => (isNew ? Promise.resolve(null) : getMealPlanTemplate(id)), [id]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/meal-plan-templates" className="text-sm text-brand-700 underline underline-offset-2">Meal plan templates</Link>
      <h1 className="mt-2 text-2xl font-medium text-ink">{isNew ? 'Add template' : data?.template?.name ?? 'Template'}</h1>
      {data?.template && <p className="mt-1 text-sm text-muted">{STATUS_LABELS[data.template.status]} · average {data.template.averageDailyCalories || 0} kcal per planned day. Calories are calculated from the recipes.</p>}
      <div className="mt-6">
        {!isNew && data?.template && <ImageField kind="meal-plan-template" id={data.template.id} image={data.template.image} name={data.template.name} readOnly={!can('nutrition.update')} />}
        {loading && <div className="space-y-3" role="status" aria-label="Loading template"><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div>}
        {error && <EmptyState title="Could not load this template" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {!loading && !error && (isNew ? <TemplateForm readOnly={!can('nutrition.create')} /> : data && <TemplateForm key={data.template.id} template={data.template} items={data.editable} readOnly={!can('nutrition.update')} />)}
      </div>
    </div>
  );
}

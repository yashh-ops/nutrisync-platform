import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { deletePlan, deletePlanItem, getPlan } from '../../services/mealPlanService.js';
import { formatDayLabel, localDateKey } from '../../utils/dates.js';
import { ItemDialog, PlanDialog } from './PlanDialogs.jsx';

export default function MealPlanPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);
  const { data: loaded, error, loading, reload } = useAsync(() => getPlan(id), [id, version]);
  const plan = loaded?.id === id ? loaded : null;

  const [renaming, setRenaming] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);

  async function removeItem() {
    setBusy(true);
    try {
      await deletePlanItem(id, removingItem.id);
      toast.success('Removed from plan');
      setRemovingItem(null);
      refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removePlan() {
    setBusy(true);
    try {
      await deletePlan(id);
      toast.success('Plan deleted');
      navigate('/meal-plans', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  const activeDay = plan ? (plan.days.find((d) => d.date === selected) ?? plan.days.find((d) => d.date === localDateKey()) ?? plan.days[0]) : null;
  const notFound = error && (error.status === 404 || error.status === 422);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link to="/meal-plans" className="text-sm font-medium text-brand-700 underline underline-offset-2">All plans</Link>

      {loading && !plan && <div className="space-y-4" role="status" aria-label="Loading plan"><Skeleton className="h-8 w-60" /><Skeleton className="h-48 w-full" /></div>}
      {error && (
        <Card><EmptyState title={notFound ? 'Plan not found' : 'Could not load this plan'} description={notFound ? 'It may have been deleted.' : error.message}>
          {!notFound && <Button onClick={reload}>Try again</Button>}
        </EmptyState></Card>
      )}

      {plan && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-medium text-ink">{plan.name}</h1>
              <p className="mt-1 text-sm text-muted">{formatDayLabel(plan.startDate)} to {formatDayLabel(plan.endDate)} · {plan.itemCount} {plan.itemCount === 1 ? 'meal' : 'meals'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink to={`/shopping-list?plans=${plan.id}`} size="sm" variant={plan.itemCount ? 'primary' : 'secondary'}>Shopping list</ButtonLink>
              <Button variant="secondary" size="sm" onClick={() => setRenaming(true)}>Edit plan</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleting(true)}>Delete</Button>
            </div>
          </div>

          <div role="tablist" aria-label="Days of the plan" className="flex gap-2 overflow-x-auto pb-1">
            {plan.days.map((d) => {
              const active = d.date === activeDay.date;
              const date = new Date(`${d.date}T12:00:00`);
              return (
                <button key={d.date} type="button" role="tab" aria-selected={active} onClick={() => setSelected(d.date)}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-xl border px-2 py-2 text-center ${active ? 'border-brand-700 bg-brand-700 text-white' : 'border-line bg-card text-ink hover:bg-brand-50'}`}>
                  <span className="text-xs">{date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                  <span className="text-lg font-bold tabular">{date.getDate()}</span>
                  <span className={`text-[10px] ${active ? 'text-brand-100' : 'text-muted'}`}>{d.totals.entryCount > 0 ? `${d.totals.calories} kcal` : 'empty'}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section aria-labelledby="day-title" className="space-y-4 lg:col-span-2">
              <h2 id="day-title" className="text-lg font-semibold text-ink">{formatDayLabel(activeDay.date)}</h2>
              {MEAL_ORDER.map((type) => (
                <Card key={type} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-ink">{MEAL_LABELS[type]}</h3>
                    <Link to={`/recipes?plan=${plan.id}&date=${activeDay.date}&meal=${type}`} className="inline-flex items-center gap-1 rounded-md border border-line px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50">
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add recipe
                    </Link>
                  </div>
                  {activeDay.meals[type].length === 0 && <p className="mt-2 text-sm text-muted">Nothing planned.</p>}
                  {activeDay.meals[type].length > 0 && (
                    <ul className="mt-3 space-y-3">
                      {activeDay.meals[type].map((item) => (
                        <li key={item.id} className="flex items-center gap-3">
                          <Thumb src={item.recipe.image} kind="recipes" slug={item.recipe.slug} width={200} ratio="" className="h-16 w-20 shrink-0 rounded-lg" />
                          <div className="min-w-0 flex-1">
                            {item.available
                              ? <Link to={`/recipes/${item.recipe.id}`} className="block truncate text-sm font-semibold text-ink hover:underline">{item.recipe.name}</Link>
                              : <p className="truncate text-sm font-semibold text-ink">{item.recipe.name}</p>}
                            <p className="text-xs text-muted">
                              {item.nutrition.calories} kcal · {item.nutrition.proteinG} g protein · {item.servings} {item.servings === 1 ? 'serving' : 'servings'}
                              {!item.available && ' · No longer available'}
                            </p>
                          </div>
                          <button type="button" onClick={() => setEditingItem(item)} aria-label={`Edit ${item.recipe.name}`} className="rounded-full p-2 text-muted hover:bg-brand-50"><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                          <button type="button" onClick={() => setRemovingItem(item)} aria-label={`Remove ${item.recipe.name}`} className="rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              ))}
            </section>

            <aside aria-label="Day summary" className="space-y-4">
              <Card as="section" aria-labelledby="sum-title">
                <h2 id="sum-title" className="text-xl font-medium text-ink">Nutrition summary</h2>
                <p className="mt-2 text-3xl font-bold tabular text-ink">{activeDay.totals.calories.toLocaleString()}<span className="text-sm font-medium text-muted"> kcal planned</span></p>
                <dl className="mt-4 space-y-2 text-sm">
                  {[['Protein', activeDay.totals.proteinG], ['Carbs', activeDay.totals.carbsG], ['Fat', activeDay.totals.fatG]].map(([label, value]) => (
                    <div key={label} className="flex justify-between border-t border-line pt-2"><dt className="text-muted">{label}</dt><dd className="font-medium tabular text-ink">{value} g</dd></div>
                  ))}
                </dl>
              </Card>
              <Card as="section" aria-labelledby="shop-title">
                <h2 id="shop-title" className="text-xl font-medium text-ink">Shopping list</h2>
                <p className="mt-1 text-sm text-muted">Ingredients for the whole plan, added up.</p>
                <ButtonLink to={`/shopping-list?plans=${plan.id}`} className="mt-3 w-full" variant={plan.itemCount ? 'primary' : 'secondary'}>Open shopping list</ButtonLink>
              </Card>
            </aside>
          </div>

          <PlanDialog plan={plan} open={renaming} onClose={() => setRenaming(false)} onSaved={() => { setRenaming(false); refresh(); }} />
          <ItemDialog planId={plan.id} dates={plan.days.map((d) => d.date)} item={editingItem} onClose={() => setEditingItem(null)} onSaved={() => { setEditingItem(null); refresh(); }} />
          <ConfirmDialog
            open={Boolean(removingItem)} title="Remove this meal?" confirmLabel="Remove" loading={busy}
            message={removingItem ? `"${removingItem.recipe.name}" will be removed from ${MEAL_LABELS[removingItem.mealType].toLowerCase()} on ${formatDayLabel(removingItem.date)}.` : ''}
            onConfirm={removeItem} onCancel={() => setRemovingItem(null)}
          />
          <ConfirmDialog
            open={deleting} title="Delete this plan?" confirmLabel="Delete plan" loading={busy}
            message={`"${plan.name}" and all its meals will be deleted. Recipes themselves are not affected.`}
            onConfirm={removePlan} onCancel={() => setDeleting(false)}
          />
        </>
      )}
    </div>
  );
}

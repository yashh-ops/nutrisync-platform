import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { DIET_LABELS } from '../../constants/foodOptions.js';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { useAsync } from '../../hooks/useAsync.js';
import { copyTemplate, getTemplate } from '../../services/mealPlanService.js';
import { isDateKey, localDateKey } from '../../utils/dates.js';

export default function TemplateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: template, error, loading, reload } = useAsync(() => getTemplate(id), [id]);
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(localDateKey());
  const [problem, setProblem] = useState({});
  const [saving, setSaving] = useState(false);

  async function copy(event) {
    event.preventDefault();
    const issues = {};
    if (name.trim() && name.trim().length < 2) issues.name = 'Use at least 2 characters, or leave it blank to keep the original name.';
    if (!isDateKey(startDate)) issues.startDate = 'Choose a start date.';
    setProblem(issues);
    if (Object.keys(issues).length > 0) return;
    setSaving(true);
    try {
      const { plan, skipped } = await copyTemplate({ templateId: id, startDate, ...(name.trim() ? { name: name.trim() } : {}) });
      toast.success(skipped > 0 ? `Plan created. ${skipped} ${skipped === 1 ? 'meal was' : 'meals were'} left out because the recipe is no longer available.` : 'Plan created. It is yours to change.');
      navigate(`/meal-plans/${plan.id}`);
    } catch (err) {
      setProblem({ form: err.message });
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/meal-plans/templates" className="text-sm text-brand-700 underline underline-offset-2">Ready-made plans</Link>
      {loading && <div className="space-y-3" role="status" aria-label="Loading plan"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-40 w-full" /></div>}
      {error && <Card><EmptyState title={error.status === 404 ? 'Plan not found' : 'Could not load this plan'} description={error.message}>{error.status !== 404 && <Button onClick={reload}>Try again</Button>}</EmptyState></Card>}
      {template && (
        <>
          <div>
            <Thumb src={template.image} kind="meal-plan-templates" slug={template.slug} width={1200} ratio="aspect-[16/9]" eager className="mb-5 max-h-72 w-full rounded-xl" />
            <h1 className="text-2xl font-medium text-ink">{template.name}</h1>
            {template.description && <p className="mt-1 text-sm text-muted">{template.description}</p>}
            <p className="mt-2 text-xs text-muted">
              {template.itemCount} meals{template.averageDailyCalories ? ` · about ${template.averageDailyCalories} kcal per planned day` : ''}
              {template.dietTags.length > 0 ? ` · ${template.dietTags.map((d) => DIET_LABELS[d] ?? d).join(', ')}` : ''}
            </p>
          </div>

          <Card as="section" aria-labelledby="copy-title">
            <h2 id="copy-title" className="text-xl font-medium text-ink">Copy to my plans</h2>
            <form onSubmit={copy} noValidate className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-start">
              <Input label="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} error={problem.name} placeholder={template.name} />
              <Input label="Day 1 is" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} error={problem.startDate} hint="Covers seven days." />
              <Button type="submit" className="sm:mt-7" loading={saving}>Copy plan</Button>
            </form>
            {problem.form && <p role="alert" className="mt-3 text-sm text-danger">{problem.form}</p>}
          </Card>

          <section aria-label="Plan contents" className="space-y-3">
            {template.days.map((d) => {
              const meals = MEAL_ORDER.flatMap((type) => d.meals[type].map((m) => ({ ...m, type })));
              return (
                <Card as="div" key={d.day}>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-semibold text-ink">Day {d.day}</h3>
                    {meals.length > 0 && <p className="text-xs text-muted">{d.totals.calories} kcal · {d.totals.proteinG} g protein</p>}
                  </div>
                  {meals.length === 0 ? <p className="mt-1 text-sm text-muted">Nothing planned.</p> : (
                    <ul className="mt-2 space-y-1 text-sm">
                      {meals.map((m) => (
                        <li key={m.id} className="flex justify-between gap-3 text-ink">
                          <span>{MEAL_LABELS[m.type]}: {m.recipe.name} <span className="text-muted">x {m.servings}</span></span>
                          <span className="shrink-0 text-muted">{m.nutrition.calories} kcal</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              );
            })}
          </section>
          <p className="text-xs text-muted">Calories are calculated from the recipes' foods and are estimates for general guidance.</p>
        </>
      )}
    </div>
  );
}

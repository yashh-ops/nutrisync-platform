import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { CUISINE_OPTIONS, DIET_TAG_OPTIONS, STATUS_LABELS } from '../../constants/foodOptions.js';
import { MEAL_LABELS, MEAL_ORDER } from '../../constants/meals.js';
import { ImageField } from '../../components/ui/ImageField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { createRecipe, getRecipe, listFoods, setRecipePublished, updateRecipe } from '../../services/adminService.js';
import { emptyRecipe, formToBody, recipeFormSchema, recipeToForm } from '../../utils/recipeForm.js';

// Search the food database and pick an ingredient. Draft foods are listed too (and marked), because a recipe
// can only be published once all its foods are.
function FoodPicker({ onPick, disabled }) {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const { data, loading, error } = useAsync(() => (q.length >= 2 ? listFoods({ q, limit: 8 }) : Promise.resolve(null)), [q]);

  return (
    <div>
      <label htmlFor="food-picker" className="mb-1.5 block text-sm font-medium text-ink">Add an ingredient</label>
      <input id="food-picker" type="search" value={text} onChange={(e) => setText(e.target.value)} disabled={disabled} placeholder="Search foods by name (at least 2 letters)"
        className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
      <div aria-live="polite">
        {q.length >= 2 && loading && !data && <p className="mt-2 text-sm text-muted">Searching...</p>}
        {error && <p className="mt-2 text-sm text-danger">{error.message}</p>}
        {data && data.items.length === 0 && <p className="mt-2 text-sm text-muted">No foods match "{q}".</p>}
        {data && data.items.length > 0 && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-card">
            {data.items.map((food) => (
              <li key={food.id}>
                <button type="button" onClick={() => { onPick(food); setText(''); }} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-brand-50">
                  <span className="text-ink">{food.name}</span>
                  <span className="text-xs text-muted">{food.nutrition.calories} kcal / 100 {food.baseUnit}{food.status === 'draft' ? ' · draft' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function RecipeForm({ recipe, readOnly, onSaved }) {
  const form = useForm({ resolver: zodResolver(recipeFormSchema), defaultValues: recipe ? recipeToForm(recipe) : emptyRecipe });
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting, isDirty } } = form;
  const ingredients = useFieldArray({ control, name: 'ingredients' });
  const steps = useFieldArray({ control, name: 'steps' });

  async function onSubmit(values) {
    try {
      const body = formToBody(values);
      const saved = recipe ? await updateRecipe(recipe.id, body) : await createRecipe(body);
      toast.success(recipe ? 'Recipe saved' : 'Recipe created as a draft');
      onSaved(saved);
    } catch (error) {
      if (error.code === 'RECIPE_EXISTS') setError('name', { type: 'server', message: error.message });
      else if (error.code === 'VALIDATION_ERROR' && error.details?.length) setError('root.server', { type: 'server', message: error.details.map((d) => d.message).join(' ') });
      else setError('root.server', { type: 'server', message: error.message });
    }
  }

  const checkboxGroup = (name, options, legend) => (
    <fieldset>
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-4">
        {options.map(({ value, label }) => (
          <label key={value} className="flex items-center gap-2 text-sm">
            <input type="checkbox" value={value} className="h-4 w-4 rounded border-line accent-brand-700" {...register(name)} />{label}
          </label>
        ))}
      </div>
      {errors[name]?.message && <p role="alert" className="mt-1.5 text-xs text-danger">{errors[name].message}</p>}
    </fieldset>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
      {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
      <fieldset disabled={readOnly} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Basics</h2>
          <Input label="Name" error={errors.name?.message} {...register('name')} />
          <div>
            <label htmlFor="recipe-description" className="mb-1.5 block text-sm font-medium text-ink">Description (optional)</label>
            <textarea id="recipe-description" rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register('description')} />
            {errors.description && <p role="alert" className="mt-1.5 text-xs text-danger">{errors.description.message}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-4">
            <Select label="Cuisine" options={CUISINE_OPTIONS} {...register('cuisine')} />
            <Input label="Makes (servings)" type="number" inputMode="numeric" error={errors.servings?.message} {...register('servings')} />
            <Input label="Prep (min)" type="number" inputMode="numeric" error={errors.prepMinutes?.message} {...register('prepMinutes')} />
            <Input label="Cook (min)" type="number" inputMode="numeric" error={errors.cookMinutes?.message} {...register('cookMinutes')} />
          </div>
          {checkboxGroup('mealTypes', MEAL_ORDER.map((m) => ({ value: m, label: MEAL_LABELS[m] })), 'Suits these meals')}
          {checkboxGroup('dietTags', DIET_TAG_OPTIONS, 'Suits these diets (editorial; customers should still check labels)')}
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-xl font-medium text-ink">Ingredients</h2>
            <p className="mt-1 text-xs text-muted">Amounts are for the whole recipe, in grams or millilitres. Nutrition per serving is calculated from the foods.</p>
          </div>
          {typeof errors.ingredients?.message === 'string' && <p role="alert" className="text-xs text-danger">{errors.ingredients.message}</p>}
          {ingredients.fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-[1fr_6.5rem_auto] items-start gap-3 sm:grid-cols-[1fr_7rem_1fr_auto]">
              <div className="col-span-3 sm:col-span-1">
                <p className="mb-1.5 text-sm font-medium text-ink">Ingredient</p>
                <p className="rounded-xl border border-line bg-cream px-4 py-2.5 text-sm text-ink">{field.foodName}</p>
                <input type="hidden" {...register(`ingredients.${index}.food`)} />
              </div>
              <Input label={`Amount (${field.baseUnit})`} type="number" step="any" inputMode="decimal" error={errors.ingredients?.[index]?.quantity?.message} {...register(`ingredients.${index}.quantity`)} />
              <Input label="Note (optional)" error={errors.ingredients?.[index]?.note?.message} {...register(`ingredients.${index}.note`)} className="col-span-2 sm:col-span-1" />
              <button type="button" onClick={() => ingredients.remove(index)} disabled={readOnly} aria-label={`Remove ${field.foodName}`}
                className="mt-7 rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          ))}
          <FoodPicker disabled={readOnly} onPick={(food) => ingredients.append({ food: food.id, foodName: food.name, baseUnit: food.baseUnit, quantity: '', note: '' })} />
        </Card>

        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Method</h2>
          {typeof errors.steps?.message === 'string' && <p role="alert" className="text-xs text-danger">{errors.steps.message}</p>}
          {steps.fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <span className="mt-9 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800" aria-hidden="true">{index + 1}</span>
              <div className="flex-1">
                <label htmlFor={`step-${index}`} className="mb-1.5 block text-sm font-medium text-ink">Step {index + 1}</label>
                <textarea id={`step-${index}`} rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register(`steps.${index}.text`)} />
                {errors.steps?.[index]?.text && <p role="alert" className="mt-1.5 text-xs text-danger">{errors.steps[index].text.message}</p>}
              </div>
              <button type="button" onClick={() => steps.remove(index)} disabled={readOnly || steps.fields.length === 1} aria-label={`Remove step ${index + 1}`}
                className="mt-8 rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark disabled:opacity-40"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          ))}
          {steps.fields.length < 30 && <Button variant="secondary" size="sm" onClick={() => steps.append({ text: '' })}><Plus className="h-4 w-4" aria-hidden="true" /> Add step</Button>}
        </Card>
      </fieldset>

      {!readOnly && (
        <div className="flex items-center justify-end gap-3">
          {isDirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
          <Link to="/recipes" className="inline-flex items-center rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-50">Cancel</Link>
          <Button type="submit" disabled={Boolean(recipe) && !isDirty} loading={isSubmitting}>{recipe ? 'Save changes' : 'Create recipe'}</Button>
        </div>
      )}
    </form>
  );
}

export default function RecipeFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const { can } = useAuth();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);
  const { data: recipe, error, loading, reload } = useAsync(() => (id ? getRecipe(id) : Promise.resolve(null)), [id]);

  async function togglePublish() {
    setPublishing(true);
    try {
      await setRecipePublished(id, recipe.status !== 'published');
      toast.success(recipe.status === 'published' ? 'Recipe unpublished' : 'Recipe published');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPublishing(false);
    }
  }

  const n = recipe?.nutritionPerServing;
  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/recipes" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to recipes</Link>
      {!isNew && loading && !recipe && <div className="mt-6 space-y-4" role="status" aria-label="Loading recipe"><Skeleton className="h-8 w-60" /><Skeleton className="h-64 w-full" /></div>}
      {error && (
        <Card className="mt-6"><EmptyState title={error.status === 404 ? 'Recipe not found' : 'Could not load this recipe'} description={error.message}>
          {error.status !== 404 && <Button onClick={reload}>Try again</Button>}
        </EmptyState></Card>
      )}
      {(isNew || recipe) && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-medium text-ink">{isNew ? 'Add recipe' : recipe.name}</h1>
              {!isNew && (
                <p className="mt-1 text-sm text-muted">
                  {STATUS_LABELS[recipe.status]}{!can('nutrition.update') && ' (read only)'}
                  {n && ` · ${n.calories} kcal, ${n.proteinG} g protein per serving (calculated)`}
                </p>
              )}
            </div>
            {!isNew && can('nutrition.publish') && <Button variant="secondary" onClick={togglePublish} loading={publishing}>{recipe.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}
          </div>
          {!isNew && <ImageField kind="recipe" id={recipe.id} image={recipe.image?.url} name={recipe.name} readOnly={!can('nutrition.update')} />}
          <RecipeForm
            key={recipe?.updatedAt ?? 'new'}
            recipe={recipe}
            readOnly={!isNew && !can('nutrition.update')}
            onSaved={(saved) => (isNew ? navigate(`/recipes/${saved.id}`, { replace: true }) : reload())}
          />
        </>
      )}
    </div>
  );
}

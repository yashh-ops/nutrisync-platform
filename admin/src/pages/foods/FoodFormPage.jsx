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
import { BASE_UNIT_OPTIONS, CUISINE_OPTIONS, DIET_TAG_OPTIONS, SOURCE_KIND_OPTIONS, STATUS_LABELS } from '../../constants/foodOptions.js';
import { ImageField } from '../../components/ui/ImageField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { createFood, getFood, listFoodCategories, setFoodPublished, updateFood } from '../../services/adminService.js';
import { emptyFood, foodFormSchema, foodToForm, formToBody } from '../../utils/foodForm.js';
import { estimatedCalories } from '../../utils/nutritionChecks.js';

function FoodForm({ food, categories, readOnly, onSaved }) {
  const form = useForm({ resolver: zodResolver(foodFormSchema), defaultValues: food ? foodToForm(food) : emptyFood });
  const { register, handleSubmit, control, watch, setError, formState: { errors, isSubmitting, isDirty } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: 'servings' });

  const unit = watch('baseUnit');
  const [protein, carbs, fat] = watch(['proteinG', 'carbsG', 'fatG']);
  const anyMacro = [protein, carbs, fat].some((v) => v !== '' && v !== undefined);
  const hint = estimatedCalories({ proteinG: Number(protein) || 0, carbsG: Number(carbs) || 0, fatG: Number(fat) || 0 });

  async function onSubmit(values) {
    try {
      const body = formToBody(values);
      const saved = food ? await updateFood(food.id, body) : await createFood(body);
      toast.success(food ? 'Food saved' : 'Food created as a draft');
      onSaved(saved);
    } catch (error) {
      if (error.code === 'FOOD_EXISTS') setError('name', { type: 'server', message: error.message });
      else if (error.code === 'VALIDATION_ERROR' && error.details?.length) {
        setError('root.server', { type: 'server', message: error.details.map((d) => d.message).join(' ') });
      } else setError('root.server', { type: 'server', message: error.message });
    }
  }

  const num = (name, label, extra = {}) => (
    <Input label={label} type="number" step="any" inputMode="decimal" error={errors[name]?.message} {...extra} {...register(name)} />
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
      {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
      <fieldset disabled={readOnly} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Basics</h2>
          <Input label="Name" error={errors.name?.message} {...register('name')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Category" error={errors.category?.message} options={[{ value: '', label: 'Choose a category' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} {...register('category')} />
            <Select label="Cuisine" options={CUISINE_OPTIONS} {...register('cuisine')} />
          </div>
          <Input label="Other names (comma separated)" hint="For example: Chapati, Phulka. Used by search." error={errors.aliasesText?.message} {...register('aliasesText')} />
          <div>
            <label htmlFor="food-description" className="mb-1.5 block text-sm font-medium text-ink">Description (optional)</label>
            <textarea id="food-description" rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register('description')} />
            {errors.description && <p role="alert" className="mt-1.5 text-xs text-danger">{errors.description.message}</p>}
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-ink">Suits these diets</legend>
            <p className="mt-1 text-xs text-muted">Editorial tags. Customers should still check labels for allergies.</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {DIET_TAG_OPTIONS.map(({ value, label }) => (
                <label key={value} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" value={value} className="h-4 w-4 rounded border-line accent-brand-700" {...register('dietTags')} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Nutrition</h2>
          <Select label="Values are" options={BASE_UNIT_OPTIONS} {...register('baseUnit')} />
          <div className="grid gap-4 sm:grid-cols-2">
            {num('calories', 'Calories (kcal)')}
            {num('proteinG', 'Protein (g)')}
            {num('carbsG', 'Total carbohydrates (g, including fibre)')}
            {num('fatG', 'Fat (g)')}
            {num('fiberG', 'Fibre (g, optional)')}
            {num('sugarG', 'Sugar (g, optional)')}
            {num('saturatedFatG', 'Saturated fat (g, optional)')}
            {num('sodiumMg', 'Sodium (mg, optional)')}
          </div>
          <p className="text-xs text-muted">
            All values per 100 {unit}. Leave optional fields blank if unknown (blank means unknown, not zero).
            {anyMacro && <> The macros add up to about <strong className="text-ink">{hint} kcal</strong>.</>}
          </p>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-xl font-medium text-ink">Serving sizes</h2>
            <p className="mt-1 text-xs text-muted">Each serving is a label and an amount in {unit}, for example "1 medium roti" = 40.</p>
          </div>
          {errors.servings?.message && <p role="alert" className="text-xs text-danger">{errors.servings.message}</p>}
          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-[1fr_7rem_auto] items-start gap-3">
              <Input label={`Serving ${index + 1} label`} error={errors.servings?.[index]?.label?.message} {...register(`servings.${index}.label`)} />
              <Input label={`Amount (${unit})`} type="number" step="any" inputMode="decimal" error={errors.servings?.[index]?.amount?.message} {...register(`servings.${index}.amount`)} />
              <button type="button" onClick={() => remove(index)} aria-label={`Remove serving ${index + 1}`} disabled={readOnly}
                className="mt-7 rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
          {fields.length < 10 && (
            <Button variant="secondary" size="sm" onClick={() => append({ label: '', amount: '' })}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add serving
            </Button>
          )}
        </Card>

        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Data source</h2>
          <Select label="Source" options={SOURCE_KIND_OPTIONS} {...register('dataKind')} />
          <div>
            <label htmlFor="data-notes" className="mb-1.5 block text-sm font-medium text-ink">Source notes</label>
            <textarea id="data-notes" rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register('dataNotes')} />
            <p className="mt-1.5 text-xs text-muted">Where the numbers came from (table name, page, product label).</p>
            {errors.dataNotes && <p role="alert" className="mt-1 text-xs text-danger">{errors.dataNotes.message}</p>}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 rounded border-line accent-brand-700" {...register('verified')} />
            I checked these values against the source above (marks the food as verified)
          </label>
          {errors.verified && <p role="alert" className="text-xs text-danger">{errors.verified.message}</p>}
        </Card>
      </fieldset>

      {!readOnly && (
        <div className="flex items-center justify-end gap-3">
          {isDirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
          <Link to="/foods" className="inline-flex items-center rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-50">Cancel</Link>
          <Button type="submit" disabled={Boolean(food) && !isDirty} loading={isSubmitting}>{food ? 'Save changes' : 'Create food'}</Button>
        </div>
      )}
    </form>
  );
}

export default function FoodFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const { can } = useAuth();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);

  const { data, error, loading, reload } = useAsync(
    async () => ({ categories: await listFoodCategories(), food: id ? await getFood(id) : null }),
    [id]
  );

  async function togglePublish() {
    setPublishing(true);
    try {
      await setFoodPublished(id, data.food.status !== 'published');
      toast.success(data.food.status === 'published' ? 'Food unpublished' : 'Food published');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/foods" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to foods</Link>
      {loading && <div className="mt-6 space-y-4" role="status" aria-label="Loading food"><Skeleton className="h-8 w-60" /><Skeleton className="h-64 w-full" /></div>}
      {error && (
        <Card className="mt-6">
          <EmptyState title={error.status === 404 ? 'Food not found' : 'Could not load this food'} description={error.message}>
            {error.status !== 404 && <Button onClick={reload}>Try again</Button>}
          </EmptyState>
        </Card>
      )}
      {data && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-medium text-ink">{isNew ? 'Add food' : data.food.name}</h1>
              {!isNew && <p className="mt-1 text-sm text-muted">{STATUS_LABELS[data.food.status]}{!can('nutrition.update') && ' (read only)'}</p>}
            </div>
            {!isNew && can('nutrition.publish') && (
              <Button variant="secondary" onClick={togglePublish} loading={publishing}>
                {data.food.status === 'published' ? 'Unpublish' : 'Publish'}
              </Button>
            )}
          </div>
          {data.categories.length === 0 && <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">Create a food category first.</p>}
          {!isNew && <ImageField kind="food" id={data.food.id} image={data.food.image?.url} name={data.food.name} readOnly={!can('nutrition.update')} />}
          <FoodForm
            key={data.food?.updatedAt ?? 'new'}
            food={data.food}
            categories={data.categories}
            readOnly={!isNew && !can('nutrition.update')}
            onSaved={(saved) => (isNew ? navigate(`/foods/${saved.id}`, { replace: true }) : reload())}
          />
        </>
      )}
    </div>
  );
}

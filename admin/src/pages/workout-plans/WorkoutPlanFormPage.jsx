import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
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
import { STATUS_LABELS } from '../../constants/foodOptions.js';
import { DIFFICULTY_LABELS, GOAL_LABELS, MEASUREMENT_LABELS, toOptions } from '../../constants/workoutOptions.js';
import { ImageField } from '../../components/ui/ImageField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { createWorkoutPlan, getWorkoutPlan, listExercises, setWorkoutPlanPublished, updateWorkoutPlan } from '../../services/adminService.js';
import { emptyPlan, formToBody, newEntry, planFormSchema, planToForm } from '../../utils/planForm.js';

function ExercisePicker({ onPick, disabled, id }) {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const { data, loading, error } = useAsync(() => (q.length >= 2 ? listExercises({ q, limit: 8 }) : Promise.resolve(null)), [q]);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">Add an exercise</label>
      <input id={id} type="search" value={text} onChange={(e) => setText(e.target.value)} disabled={disabled} placeholder="Search exercises (at least 2 letters)" className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
      <div aria-live="polite">
        {q.length >= 2 && loading && !data && <p className="mt-2 text-sm text-muted">Searching...</p>}
        {error && <p className="mt-2 text-sm text-danger">{error.message}</p>}
        {data && data.items.length === 0 && <p className="mt-2 text-sm text-muted">No exercises match "{q}".</p>}
        {data && data.items.length > 0 && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-card">
            {data.items.map((exercise) => (
              <li key={exercise.id}>
                <button type="button" onClick={() => { onPick(exercise); setText(''); }} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-brand-50">
                  <span className="text-ink">{exercise.name}</span>
                  <span className="text-xs text-muted">{MEASUREMENT_LABELS[exercise.measurementType]}{exercise.status === 'draft' ? ' · draft' : ''}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// One training day: its name and its exercises. The fields shown for each exercise depend on how it is measured.
function DayEditor({ control, register, errors, dayIndex, onRemoveDay, canRemove, readOnly }) {
  const exercises = useFieldArray({ control, name: `days.${dayIndex}.exercises` });
  const dayErrors = errors.days?.[dayIndex];

  return (
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex-1"><Input label={`Day ${dayIndex + 1} name`} error={dayErrors?.name?.message} {...register(`days.${dayIndex}.name`)} /></div>
        <button type="button" onClick={onRemoveDay} disabled={readOnly || !canRemove} aria-label={`Remove day ${dayIndex + 1}`} className="mt-8 rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark disabled:opacity-40"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
      </div>
      {typeof dayErrors?.exercises?.message === 'string' && <p role="alert" className="text-xs text-danger">{dayErrors.exercises.message}</p>}

      {exercises.fields.map((field, index) => {
        const e = dayErrors?.exercises?.[index];
        const type = field.measurementType;
        const name = (key) => `days.${dayIndex}.exercises.${index}.${key}`;
        return (
          <div key={field.id} className="rounded-xl border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">{field.exerciseName} <span className="text-xs font-normal text-muted">({MEASUREMENT_LABELS[type]})</span></p>
              <div className="flex gap-1">
                <button type="button" disabled={readOnly || index === 0} onClick={() => exercises.move(index, index - 1)} aria-label={`Move ${field.exerciseName} up`} className="rounded-full p-1.5 text-muted hover:bg-brand-50 disabled:opacity-40"><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" disabled={readOnly || index === exercises.fields.length - 1} onClick={() => exercises.move(index, index + 1)} aria-label={`Move ${field.exerciseName} down`} className="rounded-full p-1.5 text-muted hover:bg-brand-50 disabled:opacity-40"><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
                <button type="button" disabled={readOnly} onClick={() => exercises.remove(index)} aria-label={`Remove ${field.exerciseName}`} className="rounded-full p-1.5 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
              </div>
            </div>
            <input type="hidden" {...register(name('exercise'))} /><input type="hidden" {...register(name('exerciseName'))} /><input type="hidden" {...register(name('measurementType'))} />
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Input label="Sets" type="number" inputMode="numeric" error={e?.sets?.message} {...register(name('sets'))} />
              {(type === 'reps' || type === 'weight_reps') && <Input label="Reps" type="number" inputMode="numeric" error={e?.reps?.message} {...register(name('reps'))} />}
              {type === 'time' && <Input label="Seconds" type="number" inputMode="numeric" error={e?.durationSeconds?.message} {...register(name('durationSeconds'))} />}
              {type === 'distance' && <Input label="Distance (m)" type="number" inputMode="numeric" error={e?.distanceMeters?.message} {...register(name('distanceMeters'))} />}
              {type === 'distance' && <Input label="Target time (min, optional)" type="number" step="any" inputMode="decimal" error={e?.targetMinutes?.message} {...register(name('targetMinutes'))} />}
              <Input label="Rest (s)" type="number" inputMode="numeric" error={e?.restSeconds?.message} {...register(name('restSeconds'))} />
              <Input label="Note (optional)" error={e?.note?.message} {...register(name('note'))} className="col-span-2" />
            </div>
          </div>
        );
      })}
      <ExercisePicker id={`picker-${dayIndex}`} disabled={readOnly} onPick={(exercise) => exercises.append(newEntry(exercise))} />
    </Card>
  );
}

function PlanForm({ plan, readOnly, onSaved }) {
  const form = useForm({ resolver: zodResolver(planFormSchema), defaultValues: plan ? planToForm(plan) : emptyPlan });
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting, isDirty } } = form;
  const days = useFieldArray({ control, name: 'days' });

  async function onSubmit(values) {
    try {
      const body = formToBody(values);
      const saved = plan ? await updateWorkoutPlan(plan.id, body) : await createWorkoutPlan(body);
      toast.success(plan ? 'Workout plan saved' : 'Workout plan created as a draft');
      onSaved(saved);
    } catch (error) {
      if (error.code === 'PLAN_EXISTS') setError('name', { type: 'server', message: error.message });
      else setError('root.server', { type: 'server', message: error.message });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
      {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
      <fieldset disabled={readOnly} className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">Basics</h2>
          <Input label="Name" error={errors.name?.message} {...register('name')} />
          <div>
            <label htmlFor="plan-description" className="mb-1.5 block text-sm font-medium text-ink">Description (optional)</label>
            <textarea id="plan-description" rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register('description')} />
            {errors.description && <p role="alert" className="mt-1.5 text-xs text-danger">{errors.description.message}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Goal" options={toOptions(GOAL_LABELS)} {...register('goal')} />
            <Select label="Difficulty" options={toOptions(DIFFICULTY_LABELS)} {...register('difficulty')} />
            <Input label="Length (weeks)" type="number" inputMode="numeric" error={errors.weeks?.message} {...register('weeks')} />
          </div>
        </Card>

        <div>
          <h2 className="text-xl font-medium text-ink">Training days</h2>
          <p className="mt-1 text-xs text-muted">Users repeat the days in order each week. Up to 7 days.</p>
          {typeof errors.days?.message === 'string' && <p role="alert" className="mt-2 text-xs text-danger">{errors.days.message}</p>}
        </div>
        {days.fields.map((field, dayIndex) => (
          <DayEditor key={field.id} control={control} register={register} errors={errors} dayIndex={dayIndex} readOnly={readOnly}
            canRemove={days.fields.length > 1} onRemoveDay={() => days.remove(dayIndex)} />
        ))}
        {days.fields.length < 7 && <Button variant="secondary" onClick={() => days.append({ name: `Day ${days.fields.length + 1}`, exercises: [] })}><Plus className="h-4 w-4" aria-hidden="true" /> Add day</Button>}
      </fieldset>

      {!readOnly && (
        <div className="flex items-center justify-end gap-3">
          {isDirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
          <Link to="/workout-plans" className="inline-flex items-center rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-50">Cancel</Link>
          <Button type="submit" disabled={Boolean(plan) && !isDirty} loading={isSubmitting}>{plan ? 'Save changes' : 'Create workout plan'}</Button>
        </div>
      )}
    </form>
  );
}

export default function WorkoutPlanFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const { can } = useAuth();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);
  const { data: plan, error, loading, reload } = useAsync(() => (id ? getWorkoutPlan(id) : Promise.resolve(null)), [id]);

  async function togglePublish() {
    setPublishing(true);
    try {
      await setWorkoutPlanPublished(id, plan.status !== 'published');
      toast.success(plan.status === 'published' ? 'Workout plan unpublished' : 'Workout plan published');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/workout-plans" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to workout plans</Link>
      {!isNew && loading && !plan && <div className="mt-6 space-y-4" role="status" aria-label="Loading plan"><Skeleton className="h-8 w-60" /><Skeleton className="h-64 w-full" /></div>}
      {error && <Card className="mt-6"><EmptyState title={error.status === 404 ? 'Workout plan not found' : 'Could not load this plan'} description={error.message}>{error.status !== 404 && <Button onClick={reload}>Try again</Button>}</EmptyState></Card>}
      {(isNew || plan) && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-medium text-ink">{isNew ? 'Add workout plan' : plan.name}</h1>
              {!isNew && <p className="mt-1 text-sm text-muted">{STATUS_LABELS[plan.status]}{!can('workouts.update') && ' (read only)'}</p>}
            </div>
            {!isNew && can('workouts.publish') && <Button variant="secondary" onClick={togglePublish} loading={publishing}>{plan.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}
          </div>
          {!isNew && <ImageField kind="workout-plan" id={plan.id} image={plan.image} name={plan.name} readOnly={!can('workouts.update')} />}
          <PlanForm key={plan?.updatedAt ?? 'new'} plan={plan} readOnly={!isNew && !can('workouts.update')} onSaved={(saved) => (isNew ? navigate(`/workout-plans/${saved.id}`, { replace: true }) : reload())} />
        </>
      )}
    </div>
  );
}

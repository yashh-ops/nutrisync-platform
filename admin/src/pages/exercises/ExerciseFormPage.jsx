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
import { STATUS_LABELS } from '../../constants/foodOptions.js';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, EQUIPMENT_LABELS, MEASUREMENT_LABELS, MUSCLE_LABELS, toOptions } from '../../constants/workoutOptions.js';
import { ImageField } from '../../components/ui/ImageField.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { createExercise, getExercise, setExercisePublished, updateExercise } from '../../services/adminService.js';
import { emptyExercise, exerciseFormSchema, exerciseToForm, formToBody } from '../../utils/exerciseForm.js';

function ExerciseForm({ exercise, readOnly, onSaved }) {
  const form = useForm({ resolver: zodResolver(exerciseFormSchema), defaultValues: exercise ? exerciseToForm(exercise) : emptyExercise });
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting, isDirty } } = form;
  const steps = useFieldArray({ control, name: 'instructions' });

  async function onSubmit(values) {
    try {
      const body = formToBody(values);
      const saved = exercise ? await updateExercise(exercise.id, body) : await createExercise(body);
      toast.success(exercise ? 'Exercise saved' : 'Exercise created as a draft');
      onSaved(saved);
    } catch (error) {
      if (error.code === 'EXERCISE_EXISTS') setError('name', { type: 'server', message: error.message });
      else if (error.code === 'VALIDATION_ERROR' && error.details?.length) setError('root.server', { type: 'server', message: error.details.map((d) => d.message).join(' ') });
      else setError('root.server', { type: 'server', message: error.message });
    }
  }

  const checks = (name, labels, legend, columns = 'sm:grid-cols-4') => (
    <fieldset>
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className={`mt-2 grid gap-2 ${columns}`}>
        {Object.entries(labels).map(([value, label]) => (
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
            <label htmlFor="exercise-description" className="mb-1.5 block text-sm font-medium text-ink">Description (optional)</label>
            <textarea id="exercise-description" rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register('description')} />
            {errors.description && <p role="alert" className="mt-1.5 text-xs text-danger">{errors.description.message}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Type" options={toOptions(CATEGORY_LABELS)} {...register('category')} />
            <Select label="Difficulty" options={toOptions(DIFFICULTY_LABELS)} {...register('difficulty')} />
            <Select label="Measured by" options={toOptions(MEASUREMENT_LABELS)} hint="Decides which fields plans and workout logs use." {...register('measurementType')} />
          </div>
          {checks('muscleGroups', MUSCLE_LABELS, 'Muscles worked (up to 5)')}
          {checks('equipment', EQUIPMENT_LABELS, 'Equipment (up to 4; choose "No equipment" for bodyweight)')}
        </Card>

        <Card className="space-y-4">
          <h2 className="text-xl font-medium text-ink">How to do it</h2>
          {typeof errors.instructions?.message === 'string' && <p role="alert" className="text-xs text-danger">{errors.instructions.message}</p>}
          {steps.fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <span className="mt-9 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800" aria-hidden="true">{index + 1}</span>
              <div className="flex-1">
                <label htmlFor={`instruction-${index}`} className="mb-1.5 block text-sm font-medium text-ink">Step {index + 1}</label>
                <textarea id={`instruction-${index}`} rows={2} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" {...register(`instructions.${index}.text`)} />
                {errors.instructions?.[index]?.text && <p role="alert" className="mt-1.5 text-xs text-danger">{errors.instructions[index].text.message}</p>}
              </div>
              <button type="button" onClick={() => steps.remove(index)} disabled={readOnly || steps.fields.length === 1} aria-label={`Remove step ${index + 1}`} className="mt-8 rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark disabled:opacity-40"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </div>
          ))}
          {steps.fields.length < 15 && <Button variant="secondary" size="sm" onClick={() => steps.append({ text: '' })}><Plus className="h-4 w-4" aria-hidden="true" /> Add step</Button>}
          <Input label="Demonstration link (optional)" type="url" inputMode="url" hint="An https link to a photo or video. Customers see it as a link that opens in a new tab." error={errors.mediaUrl?.message} {...register('mediaUrl')} />
        </Card>
      </fieldset>

      {!readOnly && (
        <div className="flex items-center justify-end gap-3">
          {isDirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
          <Link to="/exercises" className="inline-flex items-center rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-50">Cancel</Link>
          <Button type="submit" disabled={Boolean(exercise) && !isDirty} loading={isSubmitting}>{exercise ? 'Save changes' : 'Create exercise'}</Button>
        </div>
      )}
    </form>
  );
}

export default function ExerciseFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const { can } = useAuth();
  const navigate = useNavigate();
  const [publishing, setPublishing] = useState(false);
  const { data: exercise, error, loading, reload } = useAsync(() => (id ? getExercise(id) : Promise.resolve(null)), [id]);

  async function togglePublish() {
    setPublishing(true);
    try {
      await setExercisePublished(id, exercise.status !== 'published');
      toast.success(exercise.status === 'published' ? 'Exercise unpublished' : 'Exercise published');
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/exercises" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to exercises</Link>
      {!isNew && loading && !exercise && <div className="mt-6 space-y-4" role="status" aria-label="Loading exercise"><Skeleton className="h-8 w-60" /><Skeleton className="h-64 w-full" /></div>}
      {error && <Card className="mt-6"><EmptyState title={error.status === 404 ? 'Exercise not found' : 'Could not load this exercise'} description={error.message}>{error.status !== 404 && <Button onClick={reload}>Try again</Button>}</EmptyState></Card>}
      {(isNew || exercise) && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-medium text-ink">{isNew ? 'Add exercise' : exercise.name}</h1>
              {!isNew && <p className="mt-1 text-sm text-muted">{STATUS_LABELS[exercise.status]}{!can('workouts.update') && ' (read only)'}</p>}
            </div>
            {!isNew && can('workouts.publish') && <Button variant="secondary" onClick={togglePublish} loading={publishing}>{exercise.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}
          </div>
          {!isNew && <ImageField kind="exercise" id={exercise.id} image={exercise.image?.url} name={exercise.name} readOnly={!can('workouts.update')} />}
          <ExerciseForm key={exercise?.updatedAt ?? 'new'} exercise={exercise} readOnly={!isNew && !can('workouts.update')} onSaved={(saved) => (isNew ? navigate(`/exercises/${saved.id}`, { replace: true }) : reload())} />
        </>
      )}
    </div>
  );
}

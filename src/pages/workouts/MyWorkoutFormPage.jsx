import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { MEASUREMENT_LABELS } from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { createMyWorkout, getMyWorkout, updateMyWorkout } from '../../services/workoutLogService.js';
import { listExercises } from '../../services/workoutService.js';
import { emptyWorkout, formToBody, newEntry, workoutFormSchema, workoutToForm } from '../../utils/workoutForm.js';

function ExercisePicker({ onPick }) {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const { data, loading, error } = useAsync(() => (q.length >= 2 ? listExercises({ q, limit: 8 }) : Promise.resolve(null)), [q]);
  return (
    <div>
      <label htmlFor="workout-picker" className="mb-1.5 block text-sm font-medium text-ink">Add an exercise</label>
      <input id="workout-picker" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search exercises (at least 2 letters)" className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
      <div aria-live="polite">
        {q.length >= 2 && loading && !data && <p className="mt-2 text-sm text-muted">Searching...</p>}
        {error && <p className="mt-2 text-sm text-danger">{error.message}</p>}
        {data && data.items.length === 0 && <p className="mt-2 text-sm text-muted">No exercises match "{q}".</p>}
        {data && data.items.length > 0 && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-card">
            {data.items.map((exercise) => (
              <li key={exercise.id}>
                <button type="button" onClick={() => { onPick(exercise); setText(''); }} className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-brand-50">
                  <span className="text-ink">{exercise.name}</span><span className="text-xs text-muted">{MEASUREMENT_LABELS[exercise.measurementType]}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function WorkoutForm({ workout, onSaved }) {
  const form = useForm({ resolver: zodResolver(workoutFormSchema), defaultValues: workout ? workoutToForm(workout) : emptyWorkout });
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting, isDirty } } = form;
  const list = useFieldArray({ control, name: 'exercises' });

  async function onSubmit(values) {
    try {
      const body = formToBody(values);
      const saved = workout ? await updateMyWorkout(workout.id, body) : await createMyWorkout(body);
      toast.success('Workout saved');
      onSaved(saved);
    } catch (error) {
      setError('root.server', { type: 'server', message: error.message });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
      {errors.root?.server && <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-dark">{errors.root.server.message}</p>}
      <Card className="space-y-4">
        <Input label="Workout name" error={errors.name?.message} {...register('name')} />
      </Card>
      <Card className="space-y-4">
        <h2 className="text-xl font-medium text-ink">Exercises</h2>
        {typeof errors.exercises?.message === 'string' && <p role="alert" className="text-xs text-danger">{errors.exercises.message}</p>}
        {list.fields.map((field, index) => {
          const e = errors.exercises?.[index];
          const type = field.measurementType;
          const name = (key) => `exercises.${index}.${key}`;
          return (
            <div key={field.id} className="rounded-xl border border-line p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-ink">{field.exerciseName} <span className="text-xs font-normal text-muted">({MEASUREMENT_LABELS[type]})</span></p>
                <div className="flex gap-1">
                  <button type="button" disabled={index === 0} onClick={() => list.move(index, index - 1)} aria-label={`Move ${field.exerciseName} up`} className="rounded-full p-1.5 text-muted hover:bg-brand-50 disabled:opacity-40"><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" disabled={index === list.fields.length - 1} onClick={() => list.move(index, index + 1)} aria-label={`Move ${field.exerciseName} down`} className="rounded-full p-1.5 text-muted hover:bg-brand-50 disabled:opacity-40"><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
                  <button type="button" onClick={() => list.remove(index)} aria-label={`Remove ${field.exerciseName}`} className="rounded-full p-1.5 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </div>
              <input type="hidden" {...register(name('exercise'))} /><input type="hidden" {...register(name('exerciseName'))} /><input type="hidden" {...register(name('measurementType'))} />
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Input label="Sets" type="number" inputMode="numeric" error={e?.sets?.message} {...register(name('sets'))} />
                {(type === 'reps' || type === 'weight_reps') && <Input label="Reps" type="number" inputMode="numeric" error={e?.reps?.message} {...register(name('reps'))} />}
                {type === 'time' && <Input label="Seconds" type="number" inputMode="numeric" error={e?.durationSeconds?.message} {...register(name('durationSeconds'))} />}
                {type === 'distance' && <Input label="Distance (m)" type="number" inputMode="numeric" error={e?.distanceMeters?.message} {...register(name('distanceMeters'))} />}
                <Input label="Rest (s)" type="number" inputMode="numeric" error={e?.restSeconds?.message} {...register(name('restSeconds'))} />
                <Input label="Note (optional)" error={e?.note?.message} {...register(name('note'))} className="col-span-2" />
              </div>
            </div>
          );
        })}
        <ExercisePicker onPick={(exercise) => list.append(newEntry(exercise))} />
      </Card>
      <div className="flex items-center justify-end gap-3">
        {isDirty && <p className="text-sm text-muted">You have unsaved changes.</p>}
        <Link to="/my-workouts" className="inline-flex items-center rounded-lg border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-50">Cancel</Link>
        <Button type="submit" disabled={Boolean(workout) && !isDirty} loading={isSubmitting}>{workout ? 'Save changes' : 'Save workout'}</Button>
      </div>
    </form>
  );
}

export default function MyWorkoutFormPage() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { start, starting } = useStartWorkout();
  const { data: workout, error, loading, reload } = useAsync(() => (id ? getMyWorkout(id) : Promise.resolve(null)), [id]);

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/my-workouts" className="text-sm font-medium text-brand-700 underline underline-offset-2">My workouts</Link>
      {!isNew && loading && !workout && <div className="mt-6 space-y-4" role="status" aria-label="Loading workout"><Skeleton className="h-8 w-60" /><Skeleton className="h-48 w-full" /></div>}
      {error && <Card className="mt-6"><EmptyState title={error.status === 404 ? 'Workout not found' : 'Could not load this workout'} description={error.message}>{error.status !== 404 && <Button onClick={reload}>Try again</Button>}</EmptyState></Card>}
      {(isNew || workout) && (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-medium text-ink">{isNew ? 'Create a workout' : workout.name}</h1>
            {!isNew && <Button variant="secondary" onClick={() => start({ type: 'custom', workoutId: id })} loading={starting}>Start this workout</Button>}
          </div>
          <WorkoutForm key={workout?.id ?? 'new'} workout={workout} onSaved={(saved) => (isNew ? navigate(`/my-workouts/${saved.id}`, { replace: true }) : reload())} />
        </>
      )}
    </div>
  );
}

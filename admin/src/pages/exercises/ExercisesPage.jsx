import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { STATUS_LABELS } from '../../constants/foodOptions.js';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, MUSCLE_LABELS, toOptions } from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { deleteExercise, listExercises, setExercisePublished } from '../../services/adminService.js';

export default function ExercisesPage() {
  const { can } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [muscle, setMuscle] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search.trim(), 300);

  const { data, error, loading, reload } = useAsync(
    () => listExercises({ page, limit: 15, q: q || undefined, status: status || undefined, muscle: muscle || undefined }),
    [page, q, status, muscle]
  );
  const change = (setter) => (e) => { setter(e.target.value); setPage(1); };

  async function togglePublish(exercise) {
    const publish = exercise.status !== 'published';
    try {
      await setExercisePublished(exercise.id, publish);
      toast.success(publish ? `${exercise.name} is now published` : `${exercise.name} is now a draft`);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteExercise(pendingDelete.id);
      toast.success('Exercise deleted');
      setPendingDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message); // for example: a workout plan uses it
      setPendingDelete(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Exercises</h1>
          <p className="mt-1 text-sm text-muted">The exercise library. Only published exercises are visible to the public.</p>
        </div>
        {can('workouts.create') && <ButtonLink to="/exercises/new">Add exercise</ButtonLink>}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="exercise-search" className="mb-1.5 block text-sm font-medium text-ink">Search</label>
          <input id="exercise-search" type="search" value={search} onChange={change(setSearch)} placeholder="Exercise name" className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
        </div>
        <Select label="Status" value={status} onChange={change(setStatus)} options={[{ value: '', label: 'All' }, { value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
        <Select label="Muscle" value={muscle} onChange={change(setMuscle)} options={toOptions(MUSCLE_LABELS, 'Any muscle')} />
      </div>

      <Card className="mt-6 p-0">
        {loading && !data && <div className="space-y-3 p-5" role="status" aria-label="Loading exercises"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div>}
        {error && <EmptyState title="Could not load exercises" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState>}
        {data && data.items.length === 0 && <EmptyState title="No exercises found" description={search || status || muscle ? 'Try changing the filters.' : 'Add your first exercise, or run the seed script for samples.'} />}
        {data && data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="sr-only">Exercises</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Exercise</th>
                  <th scope="col" className="px-5 py-3 font-medium">Muscles</th>
                  <th scope="col" className="px-5 py-3 font-medium">Level</th>
                  <th scope="col" className="px-5 py-3 font-medium">Status</th>
                  <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((exercise) => (
                  <tr key={exercise.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3"><Thumb src={exercise.image?.url} label={exercise.name} width={120} ratio="" className="h-10 w-14 shrink-0 rounded-md" /><Link to={`/exercises/${exercise.id}`} className="font-medium text-ink underline-offset-2 hover:underline">{exercise.name}</Link></span>
                      <p className="text-xs text-muted">{CATEGORY_LABELS[exercise.category]}{exercise.isSample ? ' · sample' : ''}</p>
                    </td>
                    <td className="px-5 py-3">{exercise.muscleGroups.map((m) => MUSCLE_LABELS[m]).join(', ')}</td>
                    <td className="px-5 py-3">{DIFFICULTY_LABELS[exercise.difficulty]}</td>
                    <td className="px-5 py-3"><span className={`rounded px-2.5 py-0.5 text-xs ${exercise.status === 'published' ? 'bg-brand-100 text-brand-800' : 'bg-cream text-muted ring-1 ring-line'}`}>{STATUS_LABELS[exercise.status]}</span></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        {can('workouts.publish') && <Button variant="secondary" size="sm" onClick={() => togglePublish(exercise)}>{exercise.status === 'published' ? 'Unpublish' : 'Publish'}</Button>}
                        {can('workouts.delete') && <Button variant="danger" size="sm" onClick={() => setPendingDelete(exercise)}>Delete</Button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {data && <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />}

      <ConfirmDialog
        open={Boolean(pendingDelete)} title="Delete this exercise?" confirmLabel="Delete" loading={busy}
        message={`"${pendingDelete?.name}" will be permanently removed. If you only want to hide it, unpublish it instead.`}
        onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

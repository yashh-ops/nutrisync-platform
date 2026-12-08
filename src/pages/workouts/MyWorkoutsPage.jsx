import { Dumbbell } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useStartWorkout } from '../../hooks/useStartWorkout.js';
import { deleteMyWorkout, listMyWorkouts } from '../../services/workoutLogService.js';
import WorkoutTabs from './WorkoutTabs.jsx';

export default function MyWorkoutsPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useAsync(() => listMyWorkouts({ page, limit: 10 }), [page]);
  const { start, starting } = useStartWorkout();
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  async function confirmDelete() {
    setBusy(true);
    try {
      await deleteMyWorkout(pendingDelete.id);
      toast.success('Workout deleted');
      setPendingDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">Workouts</h1>
          <p className="mt-1 text-sm text-muted">Your own saved workouts. You can also save a day from any workout plan.</p>
        </div>
        <ButtonLink to="/my-workouts/new">Create a workout</ButtonLink>
      </div>
      <WorkoutTabs />

      {loading && !data && <div className="space-y-3" role="status" aria-label="Loading your workouts"><Skeleton className="h-20 w-full" /><Skeleton className="h-20 w-full" /></div>}
      {error && <Card><EmptyState title="Could not load your workouts" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
      {data && data.items.length === 0 && (
        <Card><EmptyState icon={Dumbbell} title="No saved workouts yet" description="Create your own, or open a workout plan and save one of its days.">
          <div className="flex flex-wrap justify-center gap-3"><ButtonLink to="/my-workouts/new">Create a workout</ButtonLink><ButtonLink to="/workouts" variant="secondary">Browse plans</ButtonLink></div>
        </EmptyState></Card>
      )}
      {data && data.items.length > 0 && (
        <>
          <ul className="space-y-3">
            {data.items.map((w) => (
              <Card as="li" key={w.id} className="flex flex-wrap items-center gap-3 list-none">
                <div className="min-w-0 flex-1">
                  <Link to={`/my-workouts/${w.id}`} className="font-medium text-ink hover:underline">{w.name}</Link>
                  <p className="text-xs text-muted">{w.exerciseCount} {w.exerciseCount === 1 ? 'exercise' : 'exercises'}</p>
                </div>
                <Button size="sm" onClick={() => start({ type: 'custom', workoutId: w.id })} loading={starting}>Start</Button>
                <Button size="sm" variant="ghost" onClick={() => setPendingDelete(w)}>Delete</Button>
              </Card>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete this workout?" confirmLabel="Delete" loading={busy}
        message={`"${pendingDelete?.name}" will be removed. Workouts you already logged from it stay in your history.`}
        onConfirm={confirmDelete} onCancel={() => setPendingDelete(null)} />
    </div>
  );
}

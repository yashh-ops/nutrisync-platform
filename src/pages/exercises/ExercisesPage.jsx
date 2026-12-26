import { SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Pagination } from '../../components/ui/Pagination.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { CATEGORY_LABELS, DIFFICULTY_LABELS, EQUIPMENT_LABELS, MUSCLE_LABELS, toOptions } from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { listExercises } from '../../services/workoutService.js';
import WorkoutTabs from '../workouts/WorkoutTabs.jsx';

function ExerciseCard({ exercise }) {
  return (
    <Card as="li" className="animate-rise list-none overflow-hidden p-0">
      <Link to={`/exercises/${exercise.id}`} className="group block transition-colors hover:bg-brand-50">
        <Thumb src={exercise.image} kind="exercises" slug={exercise.slug} />
        <div className="p-3 sm:p-4">
        <p className="text-xs text-muted">{CATEGORY_LABELS[exercise.category]} · {DIFFICULTY_LABELS[exercise.difficulty]}</p>
        <h2 className="mt-1 text-base font-semibold text-ink">{exercise.name}</h2>
        <p className="mt-2 text-sm text-muted">{exercise.muscleGroups.map((m) => MUSCLE_LABELS[m]).join(', ')}</p>
        <p className="mt-1 text-xs text-muted">{exercise.equipment.map((e) => EQUIPMENT_LABELS[e]).join(', ')}</p>
      </div>
      </Link>
    </Card>
  );
}

export default function ExercisesPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const muscle = params.get('muscle') ?? '';
  const equipment = params.get('equipment') ?? '';
  const difficulty = params.get('difficulty') ?? '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  function setParam(key, value) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    }, { replace: key === 'q' });
  }

  const [search, setSearch] = useState(q);
  const debounced = useDebounced(search.trim(), 300);
  useEffect(() => {
    if (debounced !== q) setParam('q', debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const { data, error, loading, reload } = useAsync(
    () => listExercises({ q: q || undefined, category: category || undefined, muscle: muscle || undefined, equipment: equipment || undefined, difficulty: difficulty || undefined, page, limit: 12 }),
    [q, category, muscle, equipment, difficulty, page]
  );
  const hasFilters = Boolean(q || category || muscle || equipment || difficulty);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader tone="plain" eyebrow="Exercise library" title="Every movement, explained" description="Browse the exercise library." />
      <WorkoutTabs />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <div className="sm:col-span-4">
          <label htmlFor="exercise-search" className="mb-1.5 block text-sm font-medium text-ink">Search</label>
          <input id="exercise-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try squat or plank"
            className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
        </div>
        <Select label="Type" value={category} onChange={(e) => setParam('category', e.target.value)} options={toOptions(CATEGORY_LABELS, 'All types')} />
        <Select label="Muscle" value={muscle} onChange={(e) => setParam('muscle', e.target.value)} options={toOptions(MUSCLE_LABELS, 'Any muscle')} />
        <Select label="Equipment" value={equipment} onChange={(e) => setParam('equipment', e.target.value)} options={toOptions(EQUIPMENT_LABELS, 'Any equipment')} />
        <Select label="Difficulty" value={difficulty} onChange={(e) => setParam('difficulty', e.target.value)} options={toOptions(DIFFICULTY_LABELS, 'Any level')} />
      </div>

      <section aria-label="Results" aria-live="polite">
        {loading && !data && <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" role="status" aria-label="Loading exercises">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>}
        {error && <Card><EmptyState title="Could not load exercises" description={error.message}><Button onClick={reload}>Try again</Button></EmptyState></Card>}
        {data && data.items.length === 0 && (
          <Card><EmptyState icon={SearchX} title="No exercises found" description={hasFilters ? 'Try a different search or clear the filters.' : 'There are no published exercises yet.'}>
            {hasFilters && <Button onClick={() => { setSearch(''); setParams({}, { replace: true }); }}>Clear filters</Button>}
          </EmptyState></Card>
        )}
        {data && data.items.length > 0 && (
          <>
            <p className="mb-3 text-sm text-muted">{data.pagination.total} {data.pagination.total === 1 ? 'exercise' : 'exercises'}</p>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">{data.items.map((e) => <ExerciseCard key={e.id} exercise={e} />)}</ul>
            <Pagination page={page} totalPages={data.pagination.totalPages} onChange={(p) => setParam('page', p > 1 ? String(p) : '')} />
          </>
        )}
      </section>
    </div>
  );
}

import { ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Thumb } from '../../components/ui/Thumb.jsx';
import WorkoutVideo from '../../components/workouts/WorkoutVideo.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import {
  CATEGORY_LABELS, DIFFICULTY_LABELS, EQUIPMENT_LABELS, MEASUREMENT_LABELS, MUSCLE_LABELS, SAFETY_NOTE,
} from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { getExerciseHistory } from '../../services/workoutLogService.js';
import { describeSummary, formatDistance, formatDuration, formatWeight } from '../../utils/workoutLog.js';
import { getExercise } from '../../services/workoutService.js';

// Your own logged history for this exercise (only for signed-in users, only from completed workouts).
function Progress({ exercise }) {
  const { user } = useAuth();
  const unit = user.preferences?.weightUnit ?? 'kg';
  const { data, error, loading, reload } = useAsync(() => getExerciseHistory(exercise.id), [exercise.id]);
  const bests = data?.personalBests ?? {};
  const rows = [
    bests.maxWeightKg !== undefined && ['Heaviest weight', formatWeight(bests.maxWeightKg, unit)],
    bests.bestEstimatedOneRepMaxKg !== undefined && ['Best estimated one-rep max', `${formatWeight(bests.bestEstimatedOneRepMaxKg, unit)} (rough estimate)`],
    bests.mostReps !== undefined && ['Most reps in a workout', String(bests.mostReps)],
    bests.longestSeconds !== undefined && ['Longest total time', formatDuration(bests.longestSeconds)],
    bests.longestMeters !== undefined && ['Longest total distance', formatDistance(bests.longestMeters)],
  ].filter(Boolean);

  return (
    <Card as="section" aria-labelledby="progress-title">
      <h2 id="progress-title" className="text-xl font-medium text-ink">Your progress</h2>
      {loading && !data && <Skeleton className="mt-3 h-16 w-full" />}
      {error && <p className="mt-3 text-sm text-danger">Could not load your history. <button type="button" onClick={reload} className="font-medium underline">Try again</button></p>}
      {data && data.history.length === 0 && <p className="mt-3 text-sm text-muted">You have not logged this exercise yet. Your results will appear here after you finish a workout that includes it.</p>}
      {data && data.history.length > 0 && (
        <>
          <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {rows.map(([label, value]) => <div key={label} className="rounded-xl bg-cream px-3 py-2"><dt className="text-xs text-muted">{label}</dt><dd className="text-sm font-semibold text-ink">{value}</dd></div>)}
          </dl>
          <h3 className="mt-4 text-sm font-medium text-ink">Recent workouts</h3>
          <ul className="mt-2 divide-y divide-line">
            {[...data.history].reverse().slice(0, 5).map((point) => (
              <li key={`${point.sessionId}`} className="py-2 text-sm"><Link to={`/log/${point.sessionId}`} className="font-medium text-ink hover:underline">{point.date}</Link><span className="text-muted"> · {describeSummary(point, exercise.measurementType, unit)}</span></li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

const Chip = ({ children }) => <li className="rounded bg-brand-100 px-2 py-0.5 text-xs text-brand-800">{children}</li>;

export default function ExerciseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => getExercise(id), [id]);
  const notFound = error && (error.status === 404 || error.status === 422);
  const exercise = data?.exercise;

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/exercises" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to exercises</Link>

      {loading && !data && <div className="mt-6 space-y-4" role="status" aria-label="Loading exercise"><Skeleton className="h-8 w-60" /><Skeleton className="h-40 w-full" /></div>}
      {error && (
        <Card className="mt-6"><EmptyState title={notFound ? 'Exercise not found' : 'Could not load this exercise'} description={notFound ? 'It may have been removed.' : error.message}>
          {!notFound && <Button onClick={reload}>Try again</Button>}
        </EmptyState></Card>
      )}

      {exercise && (
        <div className="mt-4 space-y-6">
          <div>
            {exercise.videoId
              ? <WorkoutVideo videoId={exercise.videoId} title={exercise.name} image={exercise.image} kind="exercises" slug={exercise.slug} />
              : <Thumb src={exercise.image} kind="exercises" slug={exercise.slug} width={1200} ratio="aspect-[16/9]" eager className="mb-5 max-h-80 w-full rounded-xl" />}
            <p className="text-xs text-muted">{CATEGORY_LABELS[exercise.category]} · {DIFFICULTY_LABELS[exercise.difficulty]}</p>
            <h1 className="mt-1 text-2xl font-medium text-ink">{exercise.name}</h1>
            {exercise.description && <p className="mt-3 text-sm text-ink">{exercise.description}</p>}
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Muscles worked">{exercise.muscleGroups.map((m) => <Chip key={m}>{MUSCLE_LABELS[m]}</Chip>)}</ul>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Equipment">{exercise.equipment.map((e) => <Chip key={e}>{EQUIPMENT_LABELS[e]}</Chip>)}</ul>
            <p className="mt-3 text-sm text-muted">Measured by: {MEASUREMENT_LABELS[exercise.measurementType]}</p>
          </div>

          {exercise.isSample && (
            <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">This is a sample exercise written for testing. Its instructions have not been reviewed by a coach.</p>
          )}

          <Card as="section" aria-labelledby="how-title">
            <h2 id="how-title" className="text-xl font-medium text-ink">How to do it</h2>
            <ol className="mt-3 space-y-3">
              {exercise.instructions.map((step, index) => (
                <li key={index} className="flex gap-3 text-sm text-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800" aria-hidden="true">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            {exercise.mediaUrl && (
              <a href={exercise.mediaUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 underline underline-offset-2">
                Watch a demonstration <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </Card>

          {user && <Progress exercise={exercise} />}

          {data.alternatives.length > 0 && (
            <Card as="section" aria-labelledby="alt-title">
              <h2 id="alt-title" className="text-xl font-medium text-ink">Alternatives</h2>
              <p className="mt-1 text-sm text-muted">Similar exercises that work the same muscles.</p>
              <ul className="mt-3 divide-y divide-line">
                {data.alternatives.map((alt) => (
                  <li key={alt.id}>
                    <Link to={`/exercises/${alt.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:underline">
                      <span className="font-medium text-ink">{alt.name}</span>
                      <span className="text-xs text-muted">{alt.equipment.map((e) => EQUIPMENT_LABELS[e]).join(', ')} · {DIFFICULTY_LABELS[alt.difficulty]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <p className="text-xs text-muted">{SAFETY_NOTE}</p>
        </div>
      )}
    </div>
  );
}

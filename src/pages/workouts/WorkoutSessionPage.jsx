import { useCallback, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { MEASUREMENT_LABELS } from '../../constants/workoutOptions.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounced } from '../../hooks/useDebounced.js';
import { addSessionExercise, deleteSession, finishSession, getSession, removeSessionExercise, saveSets } from '../../services/workoutLogService.js';
import { listExercises } from '../../services/workoutService.js';
import { formatDayLabel } from '../../utils/dates.js';
import { describeSet, describeSummary, formatDuration, formatWeight } from '../../utils/workoutLog.js';
import RestTimer from './RestTimer.jsx';
import SessionExercise from './SessionExercise.jsx';

function ExercisePicker({ onPick, busy }) {
  const [text, setText] = useState('');
  const q = useDebounced(text.trim(), 300);
  const { data, loading, error } = useAsync(() => (q.length >= 2 ? listExercises({ q, limit: 8 }) : Promise.resolve(null)), [q]);
  return (
    <div>
      <label htmlFor="session-picker" className="mb-1.5 block text-sm font-medium text-ink">Add an exercise</label>
      <input id="session-picker" type="search" value={text} onChange={(e) => setText(e.target.value)} disabled={busy} placeholder="Search exercises (at least 2 letters)" className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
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
                  <span className="text-xs text-muted">{MEASUREMENT_LABELS[exercise.measurementType]}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Summary({ session, unit, onDelete }) {
  return (
    <div className="space-y-6">
      <Card>
        <p className="text-sm text-muted">{formatDayLabel(session.date)}{session.durationSeconds != null && ` · ${formatDuration(session.durationSeconds)}`}</p>
        <p className="mt-2 text-sm text-ink">
          {session.totals.setsCompleted} {session.totals.setsCompleted === 1 ? 'set' : 'sets'} completed
          {session.totals.volumeKg > 0 && <> · total weight lifted {formatWeight(session.totals.volumeKg, unit)}</>}
        </p>
        {session.notes && <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-sm text-ink">{session.notes}</p>}
      </Card>
      {session.exercises.map((entry) => {
        const done = entry.sets.filter((s) => s.completed);
        return (
          <Card as="section" key={entry.id} aria-labelledby={`s-${entry.id}`}>
            <h2 id={`s-${entry.id}`} className="text-base font-semibold text-ink">{entry.exerciseName}</h2>
            <p className="text-xs text-muted">{describeSummary(entry.summary, entry.measurementType, unit)}</p>
            {entry.summary?.bestEstimatedOneRepMaxKg && <p className="mt-1 text-xs text-muted">Estimated one-rep max: {formatWeight(entry.summary.bestEstimatedOneRepMaxKg, unit)} (a rough estimate, not a tested max)</p>}
            {done.length > 0 && <ol className="mt-3 space-y-1 text-sm text-ink">{done.map((s, i) => <li key={s.id}>Set {i + 1}: {describeSet(s, entry.measurementType, unit)}</li>)}</ol>}
          </Card>
        );
      })}
      <div className="flex flex-wrap justify-between gap-3">
        <Link to="/workout-history" className="text-sm font-medium text-brand-700 underline underline-offset-2">Back to history</Link>
        <Button variant="danger" size="sm" onClick={onDelete}>Delete this workout</Button>
      </div>
    </div>
  );
}

export default function WorkoutSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const unit = user.preferences?.weightUnit ?? 'kg';
  const { data: loaded, error, loading, reload } = useAsync(() => getSession(id), [id]);
  const [live, setLive] = useState(null); // the newest copy from the server after any change
  const session = live?.id === id ? live : loaded?.id === id ? loaded : null;

  const [rest, setRest] = useState(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [discarding, setDiscarding] = useState(false);
  const flushers = useRef(new Map());
  const registerFlush = useCallback((entryId, fn) => (fn ? flushers.current.set(entryId, fn) : flushers.current.delete(entryId)), []);

  const onSave = useCallback(async (entryId, sets) => setLive(await saveSets(id, entryId, sets)), [id]);
  const startRest = (seconds) => seconds > 0 && setRest({ seconds, runId: Date.now() });

  async function run(action, success) {
    setBusy(true);
    try {
      const result = await action();
      if (result) setLive(result);
      if (success) toast.success(success);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    setBusy(true);
    const results = await Promise.all([...flushers.current.values()].map((flush) => flush())); // make sure everything is saved first
    setBusy(false);
    if (results.some((ok) => !ok)) { toast.error('Fix the highlighted set before finishing.'); return; }
    if (await run(() => finishSession(id, notes.trim()), 'Workout saved')) setRest(null);
  }

  async function discard() {
    setBusy(true);
    try {
      await deleteSession(id);
      toast.success('Workout deleted');
      navigate('/workout-history', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
      setDiscarding(false);
    }
  }

  const notFound = error && (error.status === 404 || error.status === 422);
  const inProgress = session?.status === 'in_progress';

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-24">
      <Link to="/workout-history" className="text-sm font-medium text-brand-700 underline underline-offset-2">Workout history</Link>
      {loading && !session && <div className="space-y-4" role="status" aria-label="Loading workout"><Skeleton className="h-8 w-60" /><Skeleton className="h-48 w-full" /></div>}
      {error && (
        <Card><EmptyState title={notFound ? 'Workout not found' : 'Could not load this workout'} description={notFound ? 'It may have been deleted.' : error.message}>
          {!notFound && <Button onClick={reload}>Try again</Button>}
        </EmptyState></Card>
      )}

      {session && (
        <>
          <div>
            <h1 className="text-2xl font-medium text-ink">{session.name}</h1>
            <p className="mt-1 text-sm text-muted">
              {inProgress ? `In progress · ${formatDayLabel(session.date)} · ${session.totals.setsCompleted} ${session.totals.setsCompleted === 1 ? 'set' : 'sets'} done` : 'Completed workout'}
            </p>
          </div>

          {!inProgress && <Summary session={session} unit={unit} onDelete={() => setDiscarding(true)} />}

          {inProgress && (
            <>
              {session.exercises.length === 0 && <Card><EmptyState title="No exercises yet" description="Search below to add your first exercise." /></Card>}
              {session.exercises.map((entry) => (
                <SessionExercise key={entry.id} entry={entry} unit={unit} onSave={onSave} onSetDone={startRest}
                  registerFlush={registerFlush} onRemove={() => setRemoving(entry)} />
              ))}
              <Card><ExercisePicker busy={busy} onPick={(exercise) => run(() => addSessionExercise(id, exercise.id), `${exercise.name} added`)} /></Card>
              <Card className="space-y-3">
                <div>
                  <label htmlFor="session-notes" className="mb-1.5 block text-sm font-medium text-ink">Notes (optional)</label>
                  <textarea id="session-notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm" />
                </div>
                <div className="flex flex-wrap justify-between gap-3">
                  <Button variant="ghost" onClick={() => setDiscarding(true)} disabled={busy}>Discard workout</Button>
                  <Button onClick={finish} loading={busy} disabled={session.totals.setsCompleted === 0}>Finish workout</Button>
                </div>
                {session.totals.setsCompleted === 0 && <p className="text-xs text-muted">Tick "Done" on at least one set to finish.</p>}
              </Card>
            </>
          )}

          {rest && inProgress && <RestTimer seconds={rest.seconds} runId={rest.runId} onClose={() => setRest(null)} />}

          <ConfirmDialog
            open={Boolean(removing)} title="Remove this exercise?" confirmLabel="Remove" loading={busy}
            message={removing ? `"${removing.exerciseName}" and any sets you logged for it in this workout will be removed.` : ''}
            onConfirm={async () => { await run(() => removeSessionExercise(id, removing.id), 'Exercise removed'); setRemoving(null); }}
            onCancel={() => setRemoving(null)}
          />
          <ConfirmDialog
            open={discarding} title={inProgress ? 'Discard this workout?' : 'Delete this workout?'} confirmLabel={inProgress ? 'Discard' : 'Delete'} loading={busy}
            message={inProgress ? 'Everything you logged in this workout will be deleted.' : 'This workout will be removed from your history, and it will no longer count towards your totals.'}
            onConfirm={discard} onCancel={() => setDiscarding(false)}
          />
        </>
      )}
    </div>
  );
}

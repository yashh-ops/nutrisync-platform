import { Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { MEASUREMENT_LABELS } from '../../constants/workoutOptions.js';
import { FIELDS_BY_TYPE, describeSet, emptySet, formatDistance, initialSets, setIssue, toApiSets, weightLabel } from '../../utils/workoutLog.js';

const FIELD_LABEL = { reps: 'Reps', weight: 'Weight', seconds: 'Seconds', meters: 'Metres' };

function targetText(target, type) {
  if (!target?.sets) return '';
  if (type === 'time') return `${target.sets} × ${target.durationSeconds} s`;
  if (type === 'distance') return `${target.sets} × ${formatDistance(target.distanceMeters)}`;
  return `${target.sets} × ${target.reps} reps`;
}

// One exercise in a workout: its sets, saved automatically a moment after you stop typing.
// The sets are kept in local state (so typing is never interrupted); the parent only supplies the starting values.
export default function SessionExercise({ entry, unit, onSave, onRemove, onSetDone, registerFlush }) {
  const type = entry.measurementType;
  const [sets, setSets] = useState(() => initialSets(entry, unit));
  const [status, setStatus] = useState('idle'); // idle | saving | saved | error
  const [message, setMessage] = useState('');
  const [rowErrors, setRowErrors] = useState({});
  const latest = useRef(sets);
  latest.current = sets;
  const timer = useRef(null);
  const statusRef = useRef('idle');
  const setSaveStatus = (value) => { statusRef.current = value; setStatus(value); };

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    timer.current = null;
    const current = latest.current;
    const issue = current.map((s) => setIssue(s, type, unit)).find(Boolean);
    if (issue) { setSaveStatus('error'); setMessage(`${issue} Not saved yet.`); return false; }
    setSaveStatus('saving');
    try {
      await onSave(entry.id, toApiSets(current, type, unit));
      setSaveStatus('saved');
      setMessage('');
      return true;
    } catch (error) {
      setSaveStatus('error');
      setMessage(error.message);
      return false;
    }
  }, [entry.id, type, unit, onSave]);

  const saveRef = useRef(save);
  saveRef.current = save;
  const schedule = () => { clearTimeout(timer.current); timer.current = setTimeout(() => saveRef.current(), 700); };

  // Lets the page wait for pending saves before finishing, and saves on the way out.
  useEffect(() => {
    registerFlush(entry.id, async () => (timer.current ? saveRef.current() : statusRef.current !== 'error'));
    return () => {
      registerFlush(entry.id, null);
      if (timer.current) { clearTimeout(timer.current); saveRef.current(); }
    };
  }, [entry.id, registerFlush]);

  const change = (index, patch) => { setSets((current) => current.map((s, i) => (i === index ? { ...s, ...patch } : s))); schedule(); };

  function toggleDone(index) {
    const next = { ...sets[index], completed: !sets[index].completed };
    const issue = next.completed ? setIssue(next, type, unit) : '';
    if (issue) { setRowErrors((e) => ({ ...e, [sets[index].key]: issue })); return; }
    setRowErrors((e) => ({ ...e, [sets[index].key]: '' }));
    change(index, { completed: next.completed });
    if (next.completed) onSetDone(entry.restSeconds);
  }

  function addSet() {
    const last = sets.at(-1);
    setSets((current) => [...current, { ...emptySet(), ...(last ? { reps: last.reps, weight: last.weight, seconds: last.seconds, meters: last.meters } : {}) }]);
    schedule();
  }
  function removeSet(index) { setSets((current) => current.filter((_, i) => i !== index)); schedule(); }

  const previous = entry.previous;
  return (
    <Card as="section" aria-labelledby={`ex-${entry.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`ex-${entry.id}`} className="text-base font-semibold text-ink">{entry.exerciseName}</h2>
          <p className="text-xs text-muted">
            {MEASUREMENT_LABELS[type]}{entry.target?.sets ? ` · Target ${targetText(entry.target, type)}` : ''}
            {' · '}<Link to={`/exercises/${entry.exercise}`} className="underline underline-offset-2">How to / alternatives</Link>
          </p>
          {previous && <p className="mt-1 text-xs text-muted">Last time ({previous.date}): {previous.sets.map((s) => describeSet(s, type, unit)).join(', ')}</p>}
        </div>
        <button type="button" onClick={onRemove} aria-label={`Remove ${entry.exerciseName} from this workout`} className="rounded-full p-2 text-muted hover:bg-danger-soft hover:text-danger-dark"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
      </div>

      <ul className="mt-3 space-y-2">
        {sets.map((set, index) => (
          <li key={set.key} className={`rounded-xl px-3 py-2 ${set.completed ? 'bg-brand-50' : 'bg-cream'}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-12 text-sm font-medium text-ink">Set {index + 1}</span>
              {FIELDS_BY_TYPE[type].map((field) => (
                <label key={field} className="flex items-center gap-1.5 text-xs text-muted">
                  <span>{field === 'weight' ? weightLabel(unit) : FIELD_LABEL[field]}{field === 'seconds' && type === 'distance' ? ' (opt.)' : ''}</span>
                  <input
                    type="number" step="any" inputMode="decimal" value={set[field]} aria-label={`Set ${index + 1} ${FIELD_LABEL[field].toLowerCase()}`}
                    onChange={(e) => change(index, { [field]: e.target.value, completed: false })}
                    className="w-20 rounded-lg border border-line bg-card px-2 py-1.5 text-sm text-ink"
                  />
                </label>
              ))}
              <label className="ml-auto flex items-center gap-1.5 text-sm text-ink">
                <input type="checkbox" checked={set.completed} onChange={() => toggleDone(index)} className="h-5 w-5 rounded border-line accent-brand-700" />
                Done
              </label>
              <button type="button" onClick={() => removeSet(index)} disabled={sets.length === 1} aria-label={`Remove set ${index + 1}`} className="rounded-full p-1.5 text-muted hover:bg-danger-soft disabled:opacity-40"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
            </div>
            {rowErrors[set.key] && <p role="alert" className="mt-1.5 text-xs text-danger">{rowErrors[set.key]}</p>}
          </li>
        ))}
      </ul>

      <div className="mt-3 flex items-center justify-between gap-3">
        {sets.length < 20 ? (
          <button type="button" onClick={addSet} className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"><Plus className="h-4 w-4" aria-hidden="true" /> Add set</button>
        ) : <span />}
        <p aria-live="polite" role={status === 'error' ? 'alert' : undefined} className={`text-xs ${status === 'error' ? 'text-danger' : 'text-muted'}`}>
          {status === 'saving' && 'Saving...'}{status === 'saved' && 'Saved'}{status === 'error' && message}
        </p>
      </div>
    </Card>
  );
}

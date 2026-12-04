import { fromKg, toKg } from './units.js';

// ---------- formatting ----------
export const weightLabel = (unit) => (unit === 'lb' ? 'lb' : 'kg');
export const formatWeight = (kg, unit) => `${fromKg(kg, unit)} ${weightLabel(unit)}`;

export function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60} s` : ''}`;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}

export const formatDistance = (meters) => (meters >= 1000 ? `${Math.round((meters / 1000) * 100) / 100} km` : `${meters} m`);

// One line describing what was done for an exercise, by how it is measured.
export function describeSummary(summary, type, unit) {
  if (!summary || summary.setsCompleted === 0) return 'Nothing completed';
  const sets = `${summary.setsCompleted} ${summary.setsCompleted === 1 ? 'set' : 'sets'}`;
  if (type === 'weight_reps') return `${sets} · ${summary.totalReps} reps · top ${formatWeight(summary.topWeightKg, unit)} · volume ${formatWeight(summary.volumeKg, unit)}`;
  if (type === 'reps') return `${sets} · ${summary.totalReps} reps`;
  if (type === 'time') return `${sets} · ${formatDuration(summary.totalSeconds)}`;
  return `${sets} · ${formatDistance(summary.totalMeters)}${summary.totalSeconds ? ` in ${formatDuration(summary.totalSeconds)}` : ''}`;
}

// A logged set as text, e.g. "20 kg x 10", "12 reps", "45 s", "2 km in 15 min".
export function describeSet(set, type, unit) {
  if (type === 'weight_reps') return `${formatWeight(set.weightKg, unit)} × ${set.reps}`;
  if (type === 'reps') return `${set.reps} reps`;
  if (type === 'time') return formatDuration(set.durationSeconds);
  return `${formatDistance(set.distanceMeters)}${set.durationSeconds ? ` in ${formatDuration(set.durationSeconds)}` : ''}`;
}

// ---------- editing sets on screen ----------
// On screen every field is a string (so people can type freely); the API gets numbers in kg and metres.
let counter = 0;
const uid = () => `s${(counter += 1)}`;
const blank = (v) => v === '' || v === null || v === undefined;

export const FIELDS_BY_TYPE = {
  reps: ['reps'],
  weight_reps: ['weight', 'reps'],
  time: ['seconds'],
  distance: ['meters', 'seconds'],
};

export const emptySet = () => ({ key: uid(), reps: '', weight: '', seconds: '', meters: '', completed: false });

// Starting values for a set that has not been done yet: what the plan asked for, or what you did last time.
export function initialSets(entry, unit) {
  const previousSets = entry.previous?.sets ?? [];
  const lastWeight = [...entry.sets].reverse().find((s) => s.weightKg != null)?.weightKg ?? previousSets.at(-1)?.weightKg;
  return entry.sets.map((set, index) => {
    const prev = previousSets[index] ?? previousSets.at(-1);
    const pick = (own, target, last) => (own ?? target ?? last ?? '');
    const weightKg = set.weightKg ?? prev?.weightKg ?? lastWeight;
    return {
      key: set.id ?? uid(),
      reps: set.completed ? set.reps ?? '' : pick(set.reps, entry.target?.reps, prev?.reps),
      weight: weightKg == null ? '' : String(fromKg(weightKg, unit)),
      seconds: set.completed ? set.durationSeconds ?? '' : pick(set.durationSeconds, entry.target?.durationSeconds, prev?.durationSeconds),
      meters: set.completed ? set.distanceMeters ?? '' : pick(set.distanceMeters, entry.target?.distanceMeters, prev?.distanceMeters),
      completed: set.completed,
    };
  });
}

const LIMITS = { reps: [1, 1000, true, 'reps'], weight: [0, 1000, false, 'weight'], seconds: [1, 86400, true, 'seconds'], meters: [1, 1000000, false, 'distance'] };
const REQUIRED = { reps: ['reps'], weight_reps: ['weight', 'reps'], time: ['seconds'], distance: ['meters'] };

// Returns a message if the set cannot be saved as it is (empty string means fine).
// Unfinished sets may be blank; any value that IS typed must be valid; finished sets need every required field.
export function setIssue(set, type, unit) {
  for (const field of FIELDS_BY_TYPE[type]) {
    if (blank(set[field])) continue;
    const [min, max, whole, label] = LIMITS[field];
    const n = Number(set[field]);
    const limitMax = field === 'weight' ? fromKg(max, unit) : max;
    if (Number.isNaN(n) || n < min || n > limitMax || (whole && !Number.isInteger(n))) return `Enter a valid ${label}.`;
  }
  if (set.completed) {
    const missing = REQUIRED[type].find((field) => blank(set[field]));
    if (missing) return `Enter ${LIMITS[missing][3]} first.`;
  }
  return '';
}

export function toApiSets(sets, type, unit) {
  return sets.map((set) => {
    const out = { completed: set.completed };
    for (const field of FIELDS_BY_TYPE[type]) {
      if (blank(set[field])) continue;
      const n = Number(set[field]);
      if (field === 'reps') out.reps = n;
      if (field === 'weight') out.weightKg = Math.round(toKg(n, unit) * 100) / 100;
      if (field === 'seconds') out.durationSeconds = n;
      if (field === 'meters') out.distanceMeters = n;
    }
    return out;
  });
}

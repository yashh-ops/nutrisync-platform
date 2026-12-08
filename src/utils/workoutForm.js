import { z } from 'zod';

const blank = (v) => v === '' || v === null || v === undefined || Number.isNaN(v);
const optionalWhole = (min, max, unit) =>
  z.preprocess((v) => (blank(v) ? undefined : Number(v)), z.number({ invalid_type_error: 'Enter a number' }).int('Use a whole number').min(min, `Use ${min} to ${max}${unit}`).max(max, `Use ${min} to ${max}${unit}`).optional());
const setsField = z.preprocess((v) => (blank(v) ? undefined : Number(v)), z.number({ required_error: 'Enter sets', invalid_type_error: 'Enter a number' }).int('Use a whole number').min(1, 'Use 1 to 10').max(10, 'Use 1 to 10'));

// One exercise in a saved workout; which of reps / seconds / metres is needed depends on how it is measured.
const entrySchema = z
  .object({
    exercise: z.string().min(1), exerciseName: z.string(), measurementType: z.string(),
    sets: setsField, reps: optionalWhole(1, 100, ''), durationSeconds: optionalWhole(5, 7200, ' seconds'), distanceMeters: optionalWhole(10, 100000, ' metres'),
    restSeconds: optionalWhole(0, 600, ' seconds'),
    note: z.string().trim().max(120, 'Use at most 120 characters'),
  })
  .superRefine((row, ctx) => {
    const need = (field, message) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
    if ((row.measurementType === 'reps' || row.measurementType === 'weight_reps') && row.reps === undefined) need('reps', 'Enter reps');
    if (row.measurementType === 'time' && row.durationSeconds === undefined) need('durationSeconds', 'Enter seconds');
    if (row.measurementType === 'distance' && row.distanceMeters === undefined) need('distanceMeters', 'Enter metres');
  });

export const workoutFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name (at least 2 characters)').max(80, 'Use at most 80 characters'),
  exercises: z.array(entrySchema).min(1, 'Add at least one exercise').max(30, 'Use at most 30 exercises'),
});

export const emptyWorkout = { name: '', exercises: [] };

export const newEntry = (exercise) => ({
  exercise: exercise.id, exerciseName: exercise.name, measurementType: exercise.measurementType, sets: 3,
  reps: exercise.measurementType === 'reps' || exercise.measurementType === 'weight_reps' ? 10 : '',
  durationSeconds: exercise.measurementType === 'time' ? 30 : '', distanceMeters: '', restSeconds: 60, note: '',
});

export const workoutToForm = (workout) => ({
  name: workout.name,
  exercises: workout.exercises.map((e) => ({
    exercise: e.exercise.id, exerciseName: e.exercise.name, measurementType: e.exercise.measurementType, sets: e.sets, reps: e.reps ?? '',
    durationSeconds: e.durationSeconds ?? '', distanceMeters: e.distanceMeters ?? '', restSeconds: e.restSeconds ?? '', note: e.note ?? '',
  })),
});

// Only the fields that fit the exercise's measurement type are sent.
export const formToBody = (v) => ({
  name: v.name,
  exercises: v.exercises.map((e) => {
    const entry = { exercise: e.exercise, sets: e.sets };
    if (e.restSeconds !== undefined) entry.restSeconds = e.restSeconds;
    if (e.note) entry.note = e.note;
    if (e.measurementType === 'reps' || e.measurementType === 'weight_reps') entry.reps = e.reps;
    if (e.measurementType === 'time') entry.durationSeconds = e.durationSeconds;
    if (e.measurementType === 'distance') entry.distanceMeters = e.distanceMeters;
    return entry;
  }),
});

import { z } from 'zod';

const blank = (v) => v === '' || v === null || v === undefined || Number.isNaN(v);
const optionalWhole = (min, max, label) =>
  z.preprocess((v) => (blank(v) ? undefined : Number(v)), z.number({ invalid_type_error: 'Enter a number' }).int('Use a whole number').min(min, `Use ${min} to ${max}${label}`).max(max, `Use ${min} to ${max}${label}`).optional());
const requiredWhole = (min, max, requiredMessage) =>
  z.preprocess((v) => (blank(v) ? undefined : Number(v)), z.number({ required_error: requiredMessage, invalid_type_error: 'Enter a number' }).int('Use a whole number').min(min, `Use ${min} to ${max}`).max(max, `Use ${min} to ${max}`));

// One exercise on one day. Which of reps / duration / distance is needed depends on how the exercise is measured.
const entrySchema = z
  .object({
    exercise: z.string().min(1),
    exerciseName: z.string(),
    measurementType: z.string(),
    sets: requiredWhole(1, 10, 'Enter sets'),
    reps: optionalWhole(1, 100, ''),
    durationSeconds: optionalWhole(5, 7200, ' seconds'),
    distanceMeters: optionalWhole(10, 100000, ' metres'),
    targetMinutes: z.preprocess((v) => (blank(v) ? undefined : Number(v)), z.number({ invalid_type_error: 'Enter a number' }).min(0.1, 'Use at least 0.1').max(120, 'Use at most 120').optional()),
    restSeconds: optionalWhole(0, 600, ' seconds'),
    note: z.string().trim().max(120, 'Use at most 120 characters'),
  })
  .superRefine((row, ctx) => {
    const need = (field, message) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
    if ((row.measurementType === 'reps' || row.measurementType === 'weight_reps') && row.reps === undefined) need('reps', 'Enter reps');
    if (row.measurementType === 'time' && row.durationSeconds === undefined) need('durationSeconds', 'Enter seconds');
    if (row.measurementType === 'distance' && row.distanceMeters === undefined) need('distanceMeters', 'Enter metres');
  });

export const planFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name').max(100, 'Use at most 100 characters'),
  description: z.string().trim().max(800, 'Use at most 800 characters'),
  goal: z.enum(['general_fitness', 'strength', 'muscle_building', 'endurance']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  weeks: requiredWhole(1, 52, 'Enter weeks'),
  days: z
    .array(z.object({ name: z.string().trim().min(1, 'Name the day').max(60, 'Use at most 60 characters'), exercises: z.array(entrySchema).min(1, 'Add at least one exercise').max(20, 'Use at most 20 exercises') }))
    .min(1, 'Add at least one day')
    .max(7, 'Use at most 7 days'),
});

export const emptyPlan = { name: '', description: '', goal: 'general_fitness', difficulty: 'beginner', weeks: 4, days: [{ name: 'Day 1', exercises: [] }] };

export const newEntry = (exercise) => ({
  exercise: exercise.id, exerciseName: exercise.name, measurementType: exercise.measurementType,
  sets: 3, reps: exercise.measurementType === 'reps' || exercise.measurementType === 'weight_reps' ? 10 : '',
  durationSeconds: exercise.measurementType === 'time' ? 30 : '', distanceMeters: '', targetMinutes: '', restSeconds: 60, note: '',
});

export function planToForm(plan) {
  return {
    name: plan.name, description: plan.description ?? '', goal: plan.goal, difficulty: plan.difficulty, weeks: plan.weeks,
    days: plan.days.map((day) => ({
      name: day.name,
      exercises: day.exercises.map((e) => ({
        exercise: e.exercise.id, exerciseName: e.exercise.name, measurementType: e.exercise.measurementType,
        sets: e.sets, reps: e.reps ?? '',
        durationSeconds: e.exercise.measurementType === 'time' ? e.durationSeconds ?? '' : '',
        distanceMeters: e.distanceMeters ?? '',
        targetMinutes: e.exercise.measurementType === 'distance' && e.durationSeconds ? Math.round((e.durationSeconds / 60) * 10) / 10 : '',
        restSeconds: e.restSeconds ?? '', note: e.note ?? '',
      })),
    })),
  };
}

// Only the fields that fit the exercise's measurement type are sent, so stray values can never reach the API.
export function formToBody(v) {
  return {
    name: v.name, description: v.description, goal: v.goal, difficulty: v.difficulty, weeks: v.weeks,
    days: v.days.map((day) => ({
      name: day.name,
      exercises: day.exercises.map((e) => {
        const entry = { exercise: e.exercise, sets: e.sets };
        if (e.restSeconds !== undefined) entry.restSeconds = e.restSeconds;
        if (e.note) entry.note = e.note;
        if (e.measurementType === 'reps' || e.measurementType === 'weight_reps') entry.reps = e.reps;
        if (e.measurementType === 'time') entry.durationSeconds = e.durationSeconds;
        if (e.measurementType === 'distance') {
          entry.distanceMeters = e.distanceMeters;
          if (e.targetMinutes !== undefined) entry.durationSeconds = Math.round(e.targetMinutes * 60);
        }
        return entry;
      }),
    })),
  };
}

import { z } from 'zod';
import { cmToFeetInches, feetInchesToCm, fromKg, round1, toKg } from './units.js';

// ---------- schemas ----------
// Number inputs arrive as strings. Empty means "not provided".
const emptyToUndefined = (v) => (v === '' || v === null || v === undefined || Number.isNaN(v) ? undefined : Number(v));
const optionalNumber = z.preprocess(emptyToUndefined, z.number({ invalid_type_error: 'Enter a number' }).optional());

const SEX = ['', 'female', 'male'];
const ACTIVITY = ['', 'sedentary', 'light', 'moderate', 'active', 'very_active'];
const GOALS = ['', 'general_nutrition', 'weight_management', 'muscle_building', 'maintenance'];

const shapes = {
  about: {
    name: z.string().trim().min(2, 'Enter your name').max(80, 'Use at most 80 characters'),
    dateOfBirth: z.string(),
    sex: z.enum(SEX),
    weightUnit: z.enum(['kg', 'lb']),
    weight: optionalNumber,
    heightUnit: z.enum(['cm', 'ft_in']),
    heightCm: optionalNumber,
    heightFt: optionalNumber,
    heightIn: optionalNumber,
  },
  goals: {
    activityLevel: z.enum(ACTIVITY),
    fitnessGoal: z.enum(GOALS),
    weightDirection: z.enum(['lose', 'gain']),
    workoutsPerWeek: z.preprocess(
      emptyToUndefined,
      z.number({ invalid_type_error: 'Enter a number' }).int('Use a whole number').min(0, 'Use 0 to 14').max(14, 'Use 0 to 14').optional()
    ),
  },
  food: {
    dietaryPreferences: z.array(z.string()),
  },
};

// Height in centimetres from whichever unit the form uses (undefined if nothing was entered).
export function heightFromForm(v) {
  if (v.heightUnit === 'cm') return v.heightCm;
  if (v.heightFt === undefined && v.heightIn === undefined) return undefined;
  return feetInchesToCm(v.heightFt ?? 0, v.heightIn ?? 0);
}

// `required: true` is used by onboarding (we need these to calculate targets); the profile page allows blanks.
export function buildProfileSchemas({ required }) {
  const issue = (ctx, path, message) => ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

  const checkAbout = (v, ctx) => {
    if (v.dateOfBirth) {
      const dob = new Date(`${v.dateOfBirth}T00:00:00Z`);
      if (Number.isNaN(dob.getTime()) || dob > new Date()) issue(ctx, 'dateOfBirth', 'Enter a date in the past');
      else if (new Date().getUTCFullYear() - dob.getUTCFullYear() > 120) issue(ctx, 'dateOfBirth', 'Enter a realistic date of birth');
    } else if (required) issue(ctx, 'dateOfBirth', 'Enter your date of birth');

    if (v.weight === undefined) {
      if (required) issue(ctx, 'weight', 'Enter your weight');
    } else {
      const kg = toKg(v.weight, v.weightUnit);
      if (kg < 20 || kg > 500) issue(ctx, 'weight', 'Enter a realistic weight');
    }

    const cm = heightFromForm(v);
    const heightField = v.heightUnit === 'cm' ? 'heightCm' : 'heightFt';
    if (cm === undefined) {
      if (required) issue(ctx, heightField, 'Enter your height');
    } else if (cm < 50 || cm > 250 || (v.heightUnit === 'ft_in' && (v.heightIn ?? 0) > 11)) {
      issue(ctx, heightField, 'Enter a realistic height');
    }
  };

  const checkGoals = (v, ctx) => {
    if (required && !v.activityLevel) issue(ctx, 'activityLevel', 'Choose an activity level');
    if (required && !v.fitnessGoal) issue(ctx, 'fitnessGoal', 'Choose a goal');
  };

  return {
    about: z.object(shapes.about).superRefine(checkAbout),
    goals: z.object(shapes.goals).superRefine(checkGoals),
    food: z.object(shapes.food),
    full: z.object({ ...shapes.about, ...shapes.goals, ...shapes.food }).superRefine((v, ctx) => {
      checkAbout(v, ctx);
      checkGoals(v, ctx);
    }),
  };
}

// ---------- conversion between the API user and the form ----------
export function profileToForm(user) {
  const p = user.profile ?? {};
  const prefs = user.preferences ?? {};
  const weightUnit = prefs.weightUnit ?? 'kg';
  const heightUnit = prefs.heightUnit ?? 'cm';
  const feetInches = p.heightCm ? cmToFeetInches(p.heightCm) : null;

  return {
    name: user.name ?? '',
    dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
    sex: p.sex === 'female' || p.sex === 'male' ? p.sex : '',
    weightUnit,
    weight: p.weightKg ? fromKg(p.weightKg, weightUnit) : '',
    heightUnit,
    heightCm: p.heightCm && heightUnit === 'cm' ? round1(p.heightCm) : '',
    heightFt: feetInches && heightUnit === 'ft_in' ? feetInches.feet : '',
    heightIn: feetInches && heightUnit === 'ft_in' ? feetInches.inches : '',
    activityLevel: p.activityLevel ?? '',
    fitnessGoal: p.fitnessGoal ?? '',
    weightDirection: p.weightDirection ?? 'lose',
    workoutsPerWeek: p.workoutsPerWeek ?? '',
    dietaryPreferences: p.dietaryPreferences ?? [],
  };
}

// Blank optional values become null, which tells the API to remove them.
export function formToPayload(values, today) {
  const cm = heightFromForm(values);
  return {
    today,
    name: values.name,
    profile: {
      dateOfBirth: values.dateOfBirth || null,
      sex: values.sex || null,
      weightKg: values.weight === undefined ? null : round1(toKg(values.weight, values.weightUnit)),
      heightCm: cm === undefined ? null : round1(cm),
      activityLevel: values.activityLevel || null,
      fitnessGoal: values.fitnessGoal || null,
      weightDirection: values.fitnessGoal === 'weight_management' ? values.weightDirection : null,
      workoutsPerWeek: values.workoutsPerWeek ?? null,
      dietaryPreferences: values.dietaryPreferences,
    },
    preferences: { weightUnit: values.weightUnit, heightUnit: values.heightUnit },
  };
}

// API errors use API field names ("profile.weightKg"); map them onto the form's field names.
export const API_FIELD_TO_FORM = {
  name: 'name',
  'profile.dateOfBirth': 'dateOfBirth',
  'profile.sex': 'sex',
  'profile.weightKg': 'weight',
  'profile.heightCm': 'heightCm',
  'profile.activityLevel': 'activityLevel',
  'profile.fitnessGoal': 'fitnessGoal',
  'profile.workoutsPerWeek': 'workoutsPerWeek',
};

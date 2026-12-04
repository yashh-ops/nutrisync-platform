import { z } from 'zod';
import { nutritionProblems } from './nutritionChecks.js';

const emptyToUndefined = (v) => (v === '' || v === null || v === undefined || Number.isNaN(v) ? undefined : Number(v));
const required = (label, max) =>
  z.preprocess(emptyToUndefined, z.number({ required_error: `Enter ${label}`, invalid_type_error: 'Enter a number' }).min(0, 'Cannot be negative').max(max, `Use at most ${max}`));
const optional = (max) =>
  z.preprocess(emptyToUndefined, z.number({ invalid_type_error: 'Enter a number' }).min(0, 'Cannot be negative').max(max, `Use at most ${max}`).optional());

export const foodFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter a name').max(120, 'Use at most 120 characters'),
    category: z.string().min(1, 'Choose a category'),
    cuisine: z.enum(['indian', 'international']),
    baseUnit: z.enum(['g', 'ml']),
    description: z.string().trim().max(500, 'Use at most 500 characters'),
    aliasesText: z.string().max(700),
    dietTags: z.array(z.string()),
    calories: required('calories', 900),
    proteinG: required('protein', 100),
    carbsG: required('carbs', 100),
    fatG: required('fat', 100),
    fiberG: optional(100),
    sugarG: optional(100),
    saturatedFatG: optional(100),
    sodiumMg: optional(40000),
    servings: z
      .array(
        z.object({
          label: z.string().trim().min(1, 'Enter a label').max(60, 'Use at most 60 characters'),
          amount: z.preprocess(emptyToUndefined, z.number({ required_error: 'Enter an amount', invalid_type_error: 'Enter a number' }).min(0.1, 'Use at least 0.1').max(5000, 'Use at most 5000')),
        })
      )
      .max(10, 'Use at most 10 servings'),
    dataKind: z.enum(['sample', 'reference_database', 'manufacturer_label', 'other']),
    dataNotes: z.string().trim().max(500, 'Use at most 500 characters'),
    verified: z.boolean(),
  })
  .superRefine((v, ctx) => {
    for (const { field, message } of nutritionProblems(v)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
    if (v.verified && (v.dataKind === 'sample' || !v.dataNotes)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['verified'], message: 'Verified foods need a real source (not "sample") and notes.' });
    }
    const aliases = v.aliasesText.split(',').map((a) => a.trim()).filter(Boolean);
    if (aliases.length > 10) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['aliasesText'], message: 'Use at most 10 aliases.' });
  });

export const emptyFood = {
  name: '', category: '', cuisine: 'indian', baseUnit: 'g', description: '', aliasesText: '', dietTags: [],
  calories: '', proteinG: '', carbsG: '', fatG: '', fiberG: '', sugarG: '', saturatedFatG: '', sodiumMg: '',
  servings: [{ label: '', amount: '' }], dataKind: 'other', dataNotes: '', verified: false,
};

export function foodToForm(food) {
  const n = food.nutrition ?? {};
  const blank = (v) => (v === undefined || v === null ? '' : v);
  return {
    name: food.name, category: food.category?.id ?? food.category ?? '', cuisine: food.cuisine, baseUnit: food.baseUnit,
    description: food.description ?? '', aliasesText: (food.aliases ?? []).join(', '), dietTags: food.dietTags ?? [],
    calories: n.calories, proteinG: n.proteinG, carbsG: n.carbsG, fatG: n.fatG,
    fiberG: blank(n.fiberG), sugarG: blank(n.sugarG), saturatedFatG: blank(n.saturatedFatG), sodiumMg: blank(n.sodiumMg),
    servings: (food.servings ?? []).map((s) => ({ label: s.label, amount: s.amount })),
    dataKind: food.dataSource?.kind ?? 'other', dataNotes: food.dataSource?.notes ?? '', verified: Boolean(food.verified),
  };
}

// Optional values that are blank are left out, which the API treats as "unknown".
export function formToBody(v) {
  const nutrition = { calories: v.calories, proteinG: v.proteinG, carbsG: v.carbsG, fatG: v.fatG };
  for (const key of ['fiberG', 'sugarG', 'saturatedFatG', 'sodiumMg']) if (v[key] !== undefined) nutrition[key] = v[key];
  return {
    name: v.name, category: v.category, cuisine: v.cuisine, baseUnit: v.baseUnit, description: v.description,
    aliases: v.aliasesText.split(',').map((a) => a.trim()).filter(Boolean),
    dietTags: v.dietTags, nutrition,
    servings: v.servings.map((s) => ({ label: s.label, amount: s.amount })),
    dataSource: { kind: v.dataKind, ...(v.dataNotes ? { notes: v.dataNotes } : {}) },
    verified: v.verified,
  };
}

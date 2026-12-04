import { z } from 'zod';

const emptyToUndefined = (v) => (v === '' || v === null || v === undefined || Number.isNaN(v) ? undefined : Number(v));
const whole = (label, min, max) =>
  z.preprocess(emptyToUndefined, z.number({ required_error: `Enter ${label}`, invalid_type_error: 'Enter a number' }).int('Use a whole number').min(min, `Use ${min} to ${max}`).max(max, `Use ${min} to ${max}`));

export const recipeFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter a name').max(120, 'Use at most 120 characters'),
  description: z.string().trim().max(1000, 'Use at most 1000 characters'),
  cuisine: z.enum(['indian', 'international']),
  mealTypes: z.array(z.string()).min(1, 'Choose at least one meal type'),
  servings: whole('servings', 1, 50),
  prepMinutes: whole('prep time', 0, 1440),
  cookMinutes: whole('cook time', 0, 1440),
  dietTags: z.array(z.string()),
  ingredients: z
    .array(
      z.object({
        food: z.string().min(1, 'Choose a food'),
        foodName: z.string(),
        baseUnit: z.string(),
        quantity: z.preprocess(emptyToUndefined, z.number({ required_error: 'Enter an amount', invalid_type_error: 'Enter a number' }).min(0.1, 'Use at least 0.1').max(10000, 'Use at most 10000')),
        note: z.string().trim().max(80, 'Use at most 80 characters'),
      })
    )
    .min(1, 'Add at least one ingredient')
    .max(40, 'Use at most 40 ingredients'),
  steps: z.array(z.object({ text: z.string().trim().min(1, 'Write the step or remove it').max(500, 'Use at most 500 characters') })).min(1, 'Add at least one step').max(30, 'Use at most 30 steps'),
});

export const emptyRecipe = {
  name: '', description: '', cuisine: 'indian', mealTypes: [], servings: 2, prepMinutes: 10, cookMinutes: 20, dietTags: [],
  ingredients: [], steps: [{ text: '' }],
};

export function recipeToForm(recipe) {
  return {
    name: recipe.name,
    description: recipe.description ?? '',
    cuisine: recipe.cuisine,
    mealTypes: recipe.mealTypes,
    servings: recipe.servings,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    dietTags: recipe.dietTags ?? [],
    ingredients: recipe.ingredients.map((i) => ({ food: i.food.id, foodName: i.food.name, baseUnit: i.food.baseUnit, quantity: i.quantity, note: i.note ?? '' })),
    steps: recipe.steps.map((text) => ({ text })),
  };
}

export function formToBody(v) {
  return {
    name: v.name,
    description: v.description,
    cuisine: v.cuisine,
    mealTypes: v.mealTypes,
    servings: v.servings,
    prepMinutes: v.prepMinutes,
    cookMinutes: v.cookMinutes,
    dietTags: v.dietTags,
    ingredients: v.ingredients.map((i) => ({ food: i.food, quantity: i.quantity, ...(i.note ? { note: i.note } : {}) })),
    steps: v.steps.map((s) => s.text),
  };
}

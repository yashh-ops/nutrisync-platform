export const estimatedCalories = ({ proteinG = 0, carbsG = 0, fatG = 0 }) => Math.round(4 * proteinG + 4 * carbsG + 9 * fatG);

// Returns [{ field, message }]
export function nutritionProblems(n) {
  const problems = [];
  if (n.proteinG + n.carbsG + n.fatG > 100.5) problems.push({ field: 'fatG', message: 'Protein, carbs and fat together cannot exceed 100 g.' });
  if (n.fiberG !== undefined && n.fiberG > n.carbsG + 0.5) problems.push({ field: 'fiberG', message: 'Fibre cannot be more than total carbs (carbs include fibre).' });
  if (n.sugarG !== undefined && n.sugarG > n.carbsG + 0.5) problems.push({ field: 'sugarG', message: 'Sugar cannot be more than total carbs.' });
  if (n.saturatedFatG !== undefined && n.saturatedFatG > n.fatG + 0.5) problems.push({ field: 'saturatedFatG', message: 'Saturated fat cannot be more than total fat.' });
  const estimated = estimatedCalories(n);
  if (Math.abs(n.calories - estimated) > Math.max(30, 0.3 * n.calories)) {
    problems.push({ field: 'calories', message: `Calories do not match the macros (about ${estimated} kcal). Check for typos.` });
  }
  return problems;
}

export const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'];
export const MEAL_LABELS = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks' };
export const MEAL_OPTIONS = MEAL_ORDER.map((value) => ({ value, label: MEAL_LABELS[value] }));

// A sensible starting choice for "which meal is this?" based on the time of day. The user can always change it.
export function guessMeal(date = new Date()) {
  const hour = date.getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 18) return 'snack';
  return 'dinner';
}

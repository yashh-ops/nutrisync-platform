export const SEX_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
];

export const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Mostly sitting (little or no exercise)' },
  { value: 'light', label: 'Light (exercise 1-3 days a week)' },
  { value: 'moderate', label: 'Moderate (exercise 3-5 days a week)' },
  { value: 'active', label: 'Active (exercise 6-7 days a week)' },
  { value: 'very_active', label: 'Very active (hard training or a physical job)' },
];

export const GOAL_OPTIONS = [
  { value: 'general_nutrition', label: 'Eat better overall' },
  { value: 'weight_management', label: 'Manage my weight' },
  { value: 'muscle_building', label: 'Build muscle' },
  { value: 'maintenance', label: 'Maintain my current fitness' },
];

export const DIRECTION_OPTIONS = [
  { value: 'lose', label: 'Lose weight' },
  { value: 'gain', label: 'Gain weight' },
];

export const DIET_OPTIONS = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'eggetarian', label: 'Eggetarian' },
  { value: 'non_vegetarian', label: 'Non-vegetarian' },
  { value: 'gluten_free', label: 'Gluten-free' },
  { value: 'dairy_free', label: 'Dairy-free' },
];

export const WEIGHT_UNIT_OPTIONS = [{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }];
export const HEIGHT_UNIT_OPTIONS = [{ value: 'cm', label: 'cm' }, { value: 'ft_in', label: 'ft / in' }];

// Human wording for the field names the API reports as missing.
export const FIELD_LABELS = {
  dateOfBirth: 'date of birth',
  heightCm: 'height',
  weightKg: 'weight',
  activityLevel: 'activity level',
  fitnessGoal: 'goal',
};

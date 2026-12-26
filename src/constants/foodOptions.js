export const CUISINE_FILTERS = [
  { value: '', label: 'All cuisines' },
  { value: 'indian', label: 'Indian' },
  { value: 'international', label: 'World foods' },
];

// Recipes come from many cuisines (foods are Indian or international). "Other" is the older catch-all, 'international'.
export const RECIPE_CUISINE_FILTERS = [
  { value: '', label: 'All cuisines' },
  { value: 'indian', label: 'Indian' },
  { value: 'italian', label: 'Italian' },
  { value: 'mexican', label: 'Mexican' },
  { value: 'chinese', label: 'Chinese' },
  { value: 'japanese', label: 'Japanese' },
  { value: 'thai', label: 'Thai' },
  { value: 'korean', label: 'Korean' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'middle_eastern', label: 'Middle Eastern' },
  { value: 'american', label: 'American' },
  { value: 'french', label: 'French' },
  { value: 'international', label: 'Other' },
];

export const SORT_OPTIONS = [
  { value: 'name', label: 'Name (A to Z)' },
  { value: 'calories_asc', label: 'Calories (low to high)' },
  { value: 'calories_desc', label: 'Calories (high to low)' },
  { value: 'protein_desc', label: 'Protein (high to low)' },
];

export const DIET_LABELS = {
  vegan: 'Vegan', vegetarian: 'Vegetarian', eggetarian: 'Eggetarian',
  non_vegetarian: 'Non-vegetarian', gluten_free: 'Gluten-free', dairy_free: 'Dairy-free',
};

// "middle_eastern" -> "Middle Eastern"; 'international' (older data) reads as "International".
export const cuisineLabel = (c) => String(c ?? '').split('_').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

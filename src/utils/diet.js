// Diet choices for the food and recipe lists. The URL holds the choice (?diet=vegetarian), so a filtered list can be shared
// and the back button works. With no ?diet in the URL the list opens on the person's saved diet; ?diet=all means everything.
const ORDER = ['vegan', 'vegetarian', 'eggetarian']; // most to least strict. Non-vegetarian means "eats everything", so it is not a default filter.

export const DIET_CHIPS = [
  { value: '', label: 'All' },
  { value: 'vegetarian', label: 'Veg' },
  { value: 'non_vegetarian', label: 'Non-veg' },
  { value: 'eggetarian', label: 'Egg' },
  { value: 'vegan', label: 'Vegan' },
];

const prefsOf = (user) => user?.profile?.dietaryPreferences ?? [];

// What the list is filtered by: { diet: '' | 'vegetarian' | ..., fromProfile: true when it came from the saved diet }
export function resolveDiet(user, param) {
  if (param === 'all') return { diet: '', fromProfile: false };
  if (param) return { diet: param, fromProfile: false };
  const saved = ORDER.find((d) => prefsOf(user).includes(d)) ?? '';
  return { diet: saved, fromProfile: Boolean(saved) };
}

// The `diet` value sent to the API. Gluten-free and dairy-free from the profile are added only while the list is on the
// saved diet, so choosing a chip yourself gives exactly that chip.
export function dietQuery(user, resolved) {
  const extras = resolved.fromProfile ? prefsOf(user).filter((d) => d === 'gluten_free' || d === 'dairy_free') : [];
  return [resolved.diet, ...extras].filter(Boolean).join(',');
}

// Pictures that ship with the app (public/images/ui/). They are cropped from the NutriSync design reference and are
// used for banners, category tiles and fallbacks. A picture an admin uploads (Cloudinary), or a local file named after
// the item (public/images/<folder>/<slug>.jpg), always wins over these; see utils/images.js.
const dir = '/images/ui/';
export const UI_IMAGES = {
  heroDumbbell: `${dir}hero-dumbbell.jpg`,
  studio: `${dir}studio.jpg`,
  smoothie: `${dir}smoothie.jpg`,
  bowl: `${dir}bowl-hero.jpg`,
  mealBowl: `${dir}meal-bowl.jpg`,
  stretch: `${dir}woman-stretch.jpg`,
  dumbbells: `${dir}wk-dumbbells.jpg`,
  plant: `${dir}plant.jpg`,
  glass: `${dir}glass.jpg`,
};

// One photograph per food category, by the category's slug. Categories with no matching photograph (for example
// oils and sugar) are left out on purpose: a tile shows its name on a plain panel instead of a wrong picture.
const FOOD_CATEGORY = {
  fruits: 'cat-fruits',
  vegetables: 'cat-vegetables',
  'grains-breads': 'cat-grains',
  'meat-fish-soy': 'cat-proteins',
  'dairy-eggs': 'cat-dairy',
  'nuts-seeds': 'cat-snacks',
  beverages: 'cat-beverages',
  'prepared-dishes': 'cat-others',
};
export const foodCategoryImage = (slug) => (FOOD_CATEGORY[slug] ? `${dir}${FOOD_CATEGORY[slug]}.jpg` : null);

// A workout photograph by plan goal. Used only when a plan has no picture of its own.
const WORKOUT_BY_GOAL = {
  strength: 'wk-dumbbells',
  muscle_building: 'wk-dumbbells',
  endurance: 'wk-hiit',
  general_fitness: 'wk-fullbody',
};
export const workoutGoalImage = (goal) => (WORKOUT_BY_GOAL[goal] ? `${dir}${WORKOUT_BY_GOAL[goal]}.jpg` : `${dir}wk-fullbody.jpg`);

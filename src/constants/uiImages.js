// Pictures that ship with the app (public/images/ui/). They are cropped from the NutriSync design reference and are used
// only for banners and marketing sections (landing page, dashboard banner, page headers, the water card).
// They are never used for foods, recipes, exercises or workout plans: those show their own picture, uploaded in the
// admin panel or added as public/images/<folder>/<slug>.jpg (see utils/images.js), or no picture at all.
const dir = '/images/ui/';
export const UI_IMAGES = {
  heroDumbbell: `${dir}hero-dumbbell.jpg`,
  studio: `${dir}studio.jpg`,
  smoothie: `${dir}smoothie.jpg`,
  bowl: `${dir}bowl-hero.jpg`,
  stretch: `${dir}woman-stretch.jpg`,
  plant: `${dir}plant.jpg`,
  glass: `${dir}glass.jpg`,
};

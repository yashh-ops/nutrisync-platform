// Default pictures that ship with the app, used only until an admin uploads their own (Content > Hero banners):
// only for banners and marketing sections (landing page, dashboard banner, page headers, the water card).
// They are never used for foods, recipes, exercises or workout plans: those show their own picture, uploaded in the
// admin panel or added as public/images/<folder>/<slug>.jpg (see utils/images.js), or no picture at all.
const dir = '/images/ui/';
export const UI_IMAGES = {
  heroDumbbell: `${dir}hero-dumbbell.jpg`,
  studio: `${dir}studio.jpg`,
  smoothie: `${dir}smoothie.jpg`,
  stretch: `${dir}woman-stretch.jpg`,
  bowl: `${dir}bowl-hero.jpg`,
  glass: `${dir}glass.jpg`,
};

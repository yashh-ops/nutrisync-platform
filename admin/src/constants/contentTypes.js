// Mirrors backend/config/contentTypes.js (the server enforces the real rules; this only shapes the form).
export const CONTENT_TYPES = [
  { value: 'hero', label: 'Hero banners', singular: 'hero banner', help: 'The large banner with a picture at the top of the landing page and of the signed-in dashboard. One for each place.', titleLabel: 'Headline', titleMax: 80, body: { label: 'Text (optional)', max: 300, required: false }, link: 'optional', slots: [{ value: 'landing', label: 'Landing page' }, { value: 'dashboard', label: 'Dashboard (signed in)' }], slotLabel: 'Where', image: true },
  { value: 'banner', label: 'Banners', singular: 'banner', help: 'A highlighted message at the top of the landing page. Can be scheduled.', titleLabel: 'Headline', titleMax: 100, body: { label: 'Text (optional)', max: 300, required: false }, link: 'optional', schedule: true },
  { value: 'announcement', label: 'Announcements', singular: 'announcement', help: 'News shown on the landing page. Can be scheduled.', titleLabel: 'Title', titleMax: 100, body: { label: 'Message', max: 600, required: true }, link: 'optional', schedule: true },
  { value: 'nav', label: 'Navigation', singular: 'menu link', help: 'Links in the landing page header or footer.', titleLabel: 'Link text', titleMax: 30, body: null, link: 'required', slots: [{ value: 'header', label: 'Header' }, { value: 'footer', label: 'Footer' }], slotLabel: 'Where' },
  { value: 'faq', label: 'FAQs', singular: 'FAQ', help: 'Questions and answers shown on the landing page.', titleLabel: 'Question', titleMax: 200, body: { label: 'Answer', max: 1500, required: true }, link: 'none' },
  { value: 'section', label: 'Sections', singular: 'section', help: 'Extra text blocks on the landing page.', titleLabel: 'Heading', titleMax: 100, body: { label: 'Text', max: 1500, required: true }, link: 'optional', slots: [{ value: 'home', label: 'Landing page' }], slotLabel: 'Page' },
  { value: 'seo', label: 'SEO', singular: 'SEO entry', help: 'Page title and description for search results. One per page.', titleLabel: 'Page title', titleMax: 70, body: { label: 'Description', max: 160, required: true }, link: 'none', slots: [{ value: 'home', label: 'Landing page' }, { value: 'foods', label: 'Foods' }, { value: 'recipes', label: 'Recipes' }, { value: 'exercises', label: 'Exercises' }, { value: 'workout-plans', label: 'Workout plans' }], slotLabel: 'Page' },
];
export const typeOf = (value) => CONTENT_TYPES.find((t) => t.value === value);

export function isSafeLink(value) {
  if (/^\/(?!\/)[A-Za-z0-9\-._~!$&'()*+,;=:@%/?#]*$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !/\s/.test(value);
  } catch {
    return false;
  }
}

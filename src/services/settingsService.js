import { api } from './api.js';

// The few non-sensitive platform settings the app needs to explain itself (for example, that sign-up is closed).
export async function getPublicSettings() {
  const { data } = await api.get('/settings/public');
  return data.data; // { registrationOpen, publicContentBrowsing }
}

// Published, in-schedule content managed by admins: banners, announcements, navigation, FAQs, sections, SEO text.
export async function getPublicContent() {
  const { data } = await api.get('/content');
  return data.data;
}

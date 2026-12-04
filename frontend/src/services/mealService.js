import { api } from './api.js';

// All numbers (totals, remaining, percent) come from the server so every screen agrees.
export async function getDay(date) {
  const { data } = await api.get('/meals', { params: { date } });
  return data.data; // { date, meals, totals, target, progress }
}

export async function addEntry(body) {
  const { data } = await api.post('/meals/entries', body);
  return data.data.entry;
}

export async function updateEntry(id, body) {
  const { data } = await api.patch(`/meals/entries/${id}`, body);
  return data.data.entry;
}

export const deleteEntry = (id) => api.delete(`/meals/entries/${id}`);

// Foods logged lately, each once, with the portion used last time (for "log again" in one tap).
export async function getRecent(limit = 10) {
  const { data } = await api.get('/meals/recent', { params: { limit } });
  return data.data.items;
}

// Per-day totals for a date range (at most 62 days). Days with no entries are simply absent.
export async function getMealSummary(from, to) {
  const { data } = await api.get('/meals/summary', { params: { from, to } });
  return data.data.days;
}

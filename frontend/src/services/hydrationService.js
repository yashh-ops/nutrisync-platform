import { api } from './api.js';

// Totals, targets and percentages come from the server so every screen agrees.
export async function getHydrationDay(date) {
  const { data } = await api.get('/hydration', { params: { date } });
  return data.data; // { date, entries, totalMl, target, progress }
}

export async function addWater(date, amountMl) {
  const { data } = await api.post('/hydration/entries', { date, amountMl });
  return data.data.entry;
}

export async function updateWater(id, amountMl) {
  const { data } = await api.patch(`/hydration/entries/${id}`, { amountMl });
  return data.data.entry;
}

export const deleteWater = (id) => api.delete(`/hydration/entries/${id}`);

export async function saveHydrationTarget(ml, today) {
  const { data } = await api.put('/hydration/target', { ml, today });
  return data.data.target;
}

export async function getHydrationSummary(from, to) {
  const { data } = await api.get('/hydration/summary', { params: { from, to } });
  return data.data.days; // only days that have entries
}

import { api } from './api.js';

// Returns { user, target } where target describes what happened to the nutrition target.
export async function saveProfile(body) {
  const { data } = await api.patch('/profile', body);
  return data.data;
}

export async function fetchCurrentTarget() {
  const { data } = await api.get('/nutrition/targets/current');
  return data.data;
}

export async function saveManualTarget(body) {
  const { data } = await api.put('/nutrition/targets/manual', body);
  return data.data;
}

export async function recalculateTarget(today) {
  const { data } = await api.post('/nutrition/targets/recalculate', { today });
  return data.data;
}

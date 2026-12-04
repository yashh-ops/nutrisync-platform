import { api } from './api.js';

// Overview, goals and measurements all come from saved records; the server does the maths.
export async function getOverview(period, date, today) {
  const { data } = await api.get('/progress/overview', { params: { period, date, today } });
  return data.data;
}
export async function listMeasurements(params) {
  const { data } = await api.get('/progress/measurements', { params });
  return data.data.measurements;
}
export async function latestMeasurements() {
  const { data } = await api.get('/progress/measurements/latest');
  return data.data.latest;
}
export async function saveMeasurement(body) {
  const { data } = await api.put('/progress/measurements', body);
  return data.data.measurement;
}
export const deleteMeasurement = (id) => api.delete(`/progress/measurements/${id}`);

export async function listGoals(status, today) {
  const { data } = await api.get('/goals', { params: { status, today } });
  return data.data.goals;
}
export async function createGoal(body) {
  const { data } = await api.post('/goals', body);
  return data.data.goal;
}
export async function updateGoal(id, body) {
  const { data } = await api.patch(`/goals/${id}`, body);
  return data.data.goal;
}
export const deleteGoal = (id) => api.delete(`/goals/${id}`);

// Your own data as a file. The server sends JSON; we hand it to the browser as a download.
export async function downloadMyData() {
  const { data } = await api.get('/account/export');
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `nutrisync-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const deleteMyAccount = (password) => api.post('/account/delete', { password });

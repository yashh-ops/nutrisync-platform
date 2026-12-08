import { api } from './api.js';

// ---- user's own workouts ----
export async function listMyWorkouts(params) {
  const { data } = await api.get('/my-workouts', { params });
  return { items: data.data, pagination: data.pagination };
}
export async function getMyWorkout(id) {
  const { data } = await api.get(`/my-workouts/${id}`);
  return data.data.workout;
}
export async function createMyWorkout(body) {
  const { data } = await api.post('/my-workouts', body);
  return data.data.workout;
}
export async function updateMyWorkout(id, body) {
  const { data } = await api.patch(`/my-workouts/${id}`, body);
  return data.data.workout;
}
export const deleteMyWorkout = (id) => api.delete(`/my-workouts/${id}`);
export async function saveDayAsWorkout(planId, dayId) {
  const { data } = await api.post('/my-workouts/from-plan', { planId, dayId });
  return data.data.workout;
}

// ---- sessions ----
export async function startSession(date, from) {
  const { data } = await api.post('/workout-sessions', { date, from });
  return data.data.session;
}
export async function getSession(id) {
  const { data } = await api.get(`/workout-sessions/${id}`);
  return data.data.session;
}
export async function listSessions(params) {
  const { data } = await api.get('/workout-sessions', { params });
  return { items: data.data, pagination: data.pagination };
}
export async function saveSets(sessionId, entryId, sets) {
  const { data } = await api.put(`/workout-sessions/${sessionId}/exercises/${entryId}/sets`, { sets });
  return data.data.session;
}
export async function addSessionExercise(sessionId, exerciseId) {
  const { data } = await api.post(`/workout-sessions/${sessionId}/exercises`, { exerciseId });
  return data.data.session;
}
export async function removeSessionExercise(sessionId, entryId) {
  const { data } = await api.delete(`/workout-sessions/${sessionId}/exercises/${entryId}`);
  return data.data.session;
}
export async function finishSession(sessionId, notes) {
  const { data } = await api.post(`/workout-sessions/${sessionId}/finish`, notes ? { notes } : {});
  return data.data.session;
}
export const deleteSession = (id) => api.delete(`/workout-sessions/${id}`);

export async function getWorkoutSummary(from, to) {
  const { data } = await api.get('/workout-sessions/summary', { params: { from, to } });
  return data.data.days; // only days with a completed session
}
export async function getExerciseHistory(exerciseId) {
  const { data } = await api.get(`/workout-sessions/exercise-history/${exerciseId}`);
  return data.data; // { history, personalBests }
}

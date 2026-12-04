import { api } from './api.js';

// Exercises and workout plans are public. Lists return { items, pagination }.
export async function listExercises(params) {
  const { data } = await api.get('/exercises', { params });
  return { items: data.data, pagination: data.pagination };
}
export async function getExercise(id) {
  const { data } = await api.get(`/exercises/${id}`);
  return data.data; // { exercise, alternatives }
}
export async function listWorkoutPlans(params) {
  const { data } = await api.get('/workout-plans', { params });
  return { items: data.data, pagination: data.pagination };
}
export async function getWorkoutPlan(id) {
  const { data } = await api.get(`/workout-plans/${id}`);
  return data.data.plan;
}

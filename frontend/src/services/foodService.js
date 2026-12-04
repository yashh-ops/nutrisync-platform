import { api } from './api.js';

// The food API is public. Lists return { items, pagination }.
export async function listFoods(params) {
  const { data } = await api.get('/foods', { params });
  return { items: data.data, pagination: data.pagination };
}

export async function getFood(id) {
  const { data } = await api.get(`/foods/${id}`);
  return data.data.food;
}

// The server does the nutrition maths so every screen shows the same numbers.
// params: { quantity } or { servingId, count }
export async function fetchFoodNutrition(id, params) {
  const { data } = await api.get(`/foods/${id}/nutrition`, { params });
  return data.data;
}

export async function listFoodCategories() {
  const { data } = await api.get('/food-categories');
  return data.data;
}

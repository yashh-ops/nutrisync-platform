import { api } from './api.js';

// Recipes are public. Nutrition is calculated by the server from the ingredient foods.
export async function listRecipes(params) {
  const { data } = await api.get('/recipes', { params });
  return { items: data.data, pagination: data.pagination };
}

export async function getRecipe(id, servings) {
  const { data } = await api.get(`/recipes/${id}`, { params: servings ? { servings } : undefined });
  return data.data.recipe;
}

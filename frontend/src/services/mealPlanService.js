import { api } from './api.js';

// Every call returns the whole plan where relevant, so the screen never has to patch local state by hand.
export async function listPlans(params) {
  const { data } = await api.get('/meal-plans', { params });
  return { items: data.data, pagination: data.pagination };
}
export async function createPlan(body) {
  const { data } = await api.post('/meal-plans', body);
  return data.data.plan;
}
export async function getPlan(id) {
  const { data } = await api.get(`/meal-plans/${id}`);
  return data.data.plan;
}
export async function updatePlan(id, body) {
  const { data } = await api.patch(`/meal-plans/${id}`, body);
  return data.data.plan;
}
export const deletePlan = (id) => api.delete(`/meal-plans/${id}`);

export async function addPlanItem(planId, body) {
  const { data } = await api.post(`/meal-plans/${planId}/items`, body);
  return data.data.plan;
}
export async function updatePlanItem(planId, itemId, body) {
  const { data } = await api.patch(`/meal-plans/${planId}/items/${itemId}`, body);
  return data.data.plan;
}
export async function deletePlanItem(planId, itemId) {
  const { data } = await api.delete(`/meal-plans/${planId}/items/${itemId}`);
  return data.data.plan;
}
export async function getShoppingList(planIds) {
  const { data } = await api.get('/meal-plans/shopping-list', { params: { planIds: planIds.join(',') } });
  return data.data; // { plans, items }
}

// ---------- official templates ----------
export async function listTemplates(params) {
  const { data } = await api.get('/meal-plan-templates', { params });
  return { items: data.data, pagination: data.pagination };
}
export async function getTemplate(id) {
  const { data } = await api.get(`/meal-plan-templates/${id}`);
  return data.data.template;
}
// Returns { plan, skipped }: `skipped` counts meals left out because their recipe is no longer published.
export async function copyTemplate(body) {
  const { data } = await api.post('/meal-plans/from-template', body);
  return data.data;
}

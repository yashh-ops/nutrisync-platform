import { api } from './api.js';

// Lists return { items, pagination } so pages do not need to know the response envelope.
async function getList(url, params) {
  const { data } = await api.get(url, { params });
  return { items: data.data, pagination: data.pagination };
}

export const listAdmins = (params) => getList('/admin/admins', params);
export const listAuditLogs = (params) => getList('/admin/audit-logs', params);

export async function setAdminStatus(id, isActive) {
  const { data } = await api.patch(`/admin/admins/${id}/status`, { isActive });
  return data.data.admin;
}

export async function getRbacMeta() {
  const { data } = await api.get('/admin/rbac/meta');
  return data.data; // { permissions, roles, roleDefaults }
}

export async function getAdmin(id) {
  const { data } = await api.get(`/admin/admins/${id}`);
  return data.data.admin;
}

export async function createAdmin(body) {
  const { data } = await api.post('/admin/admins', body);
  return data.data.admin;
}

export async function updateAdminAccess(id, body) {
  const { data } = await api.patch(`/admin/admins/${id}/access`, body);
  return data.data.admin;
}

// ---------- foods and categories ----------
export const listFoods = (params) => getList('/admin/foods', params);

export async function getFood(id) {
  const { data } = await api.get(`/admin/foods/${id}`);
  return data.data.food;
}
export async function createFood(body) {
  const { data } = await api.post('/admin/foods', body);
  return data.data.food;
}
export async function updateFood(id, body) {
  const { data } = await api.patch(`/admin/foods/${id}`, body);
  return data.data.food;
}
export const deleteFood = (id) => api.delete(`/admin/foods/${id}`);
export async function setFoodPublished(id, published) {
  const { data } = await api.post(`/admin/foods/${id}/${published ? 'publish' : 'unpublish'}`);
  return data.data.food;
}

export async function listFoodCategories() {
  const { data } = await api.get('/admin/food-categories');
  return data.data;
}
export async function createFoodCategory(body) {
  const { data } = await api.post('/admin/food-categories', body);
  return data.data.category;
}
export async function updateFoodCategory(id, body) {
  const { data } = await api.patch(`/admin/food-categories/${id}`, body);
  return data.data.category;
}
export const deleteFoodCategory = (id) => api.delete(`/admin/food-categories/${id}`);

// ---------- recipes ----------
export const listRecipes = (params) => getList('/admin/recipes', params);

export async function getRecipe(id) {
  const { data } = await api.get(`/admin/recipes/${id}`);
  return data.data.recipe;
}
export async function createRecipe(body) {
  const { data } = await api.post('/admin/recipes', body);
  return data.data.recipe;
}
export async function updateRecipe(id, body) {
  const { data } = await api.patch(`/admin/recipes/${id}`, body);
  return data.data.recipe;
}
export const deleteRecipe = (id) => api.delete(`/admin/recipes/${id}`);
export async function setRecipePublished(id, published) {
  const { data } = await api.post(`/admin/recipes/${id}/${published ? 'publish' : 'unpublish'}`);
  return data.data.recipe;
}

// ---------- exercises and workout plans ----------
export const listExercises = (params) => getList('/admin/exercises', params);
export async function getExercise(id) {
  const { data } = await api.get(`/admin/exercises/${id}`);
  return data.data.exercise;
}
export async function createExercise(body) {
  const { data } = await api.post('/admin/exercises', body);
  return data.data.exercise;
}
export async function updateExercise(id, body) {
  const { data } = await api.patch(`/admin/exercises/${id}`, body);
  return data.data.exercise;
}
export const deleteExercise = (id) => api.delete(`/admin/exercises/${id}`);
export async function setExercisePublished(id, published) {
  const { data } = await api.post(`/admin/exercises/${id}/${published ? 'publish' : 'unpublish'}`);
  return data.data.exercise;
}

export const listWorkoutPlans = (params) => getList('/admin/workout-plans', params);
export async function getWorkoutPlan(id) {
  const { data } = await api.get(`/admin/workout-plans/${id}`);
  return data.data.plan;
}
export async function createWorkoutPlan(body) {
  const { data } = await api.post('/admin/workout-plans', body);
  return data.data.plan;
}
export async function updateWorkoutPlan(id, body) {
  const { data } = await api.patch(`/admin/workout-plans/${id}`, body);
  return data.data.plan;
}
export const deleteWorkoutPlan = (id) => api.delete(`/admin/workout-plans/${id}`);
export async function setWorkoutPlanPublished(id, published) {
  const { data } = await api.post(`/admin/workout-plans/${id}/${published ? 'publish' : 'unpublish'}`);
  return data.data.plan;
}

// ---------- dashboard and users ----------
export async function getDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data.data; // { generatedAt, sections } (only the sections this admin may see)
}
export const listUsers = (params) => getList('/admin/users', params);
export async function getUser(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data.data; // { user, activity? }
}
export async function setUserStatus(id, status, reason) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { status, ...(reason ? { reason } : {}) });
  return data.data.user;
}
export const deleteUser = (id, confirmEmail, reason) => api.post(`/admin/users/${id}/delete`, { confirmEmail, ...(reason ? { reason } : {}) });

// ---------- reports ----------
export async function getReport(report, params) {
  const { data } = await api.get(`/admin/reports/${report}`, { params });
  return data.data; // { report, from, to, definition, summary[], tables[] }
}

// The server sends CSV text; we hand it to the browser as a download.
export async function downloadReportCsv(report, table, params) {
  const { data } = await api.get(`/admin/reports/${report}/export`, { params: { ...params, table } });
  const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `nutrisync-${report}-${table}-${params.from}-to-${params.to}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// ---------- platform settings ----------
export async function listSettings() {
  const { data } = await api.get('/admin/settings');
  return data.data.settings;
}
export async function saveSetting(key, value) {
  const { data } = await api.put(`/admin/settings/${key}`, { value });
  return data.data.settings;
}

// ---------- content management ----------
export const listContent = (params) => getList('/admin/content', params);
export async function createContent(body) {
  const { data } = await api.post('/admin/content', body);
  return data.data.item;
}
export async function updateContent(id, body) {
  const { data } = await api.patch(`/admin/content/${id}`, body);
  return data.data.item;
}
export async function deleteContent(id) {
  await api.delete(`/admin/content/${id}`);
}
export async function setContentPublished(id, publish) {
  const { data } = await api.post(`/admin/content/${id}/${publish ? 'publish' : 'unpublish'}`);
  return data.data.item;
}

// ---------- official meal plan templates ----------
export const listMealPlanTemplates = (params) => getList('/admin/meal-plan-templates', params);
export async function getMealPlanTemplate(id) {
  const { data } = await api.get(`/admin/meal-plan-templates/${id}`);
  return data.data; // { template (calculated view), editable (plain items for the form) }
}
export async function createMealPlanTemplate(body) {
  const { data } = await api.post('/admin/meal-plan-templates', body);
  return data.data.template;
}
export async function updateMealPlanTemplate(id, body) {
  const { data } = await api.patch(`/admin/meal-plan-templates/${id}`, body);
  return data.data.template;
}
export const deleteMealPlanTemplate = (id) => api.delete(`/admin/meal-plan-templates/${id}`);
export async function setMealPlanTemplatePublished(id, published) {
  const { data } = await api.post(`/admin/meal-plan-templates/${id}/${published ? 'publish' : 'unpublish'}`);
  return data.data.template;
}

// ---------- images (Cloudinary, uploaded through the API) ----------
export async function getImageStatus() {
  const { data } = await api.get('/admin/images/status');
  return data.data; // { configured }
}
// kind: food | recipe | meal-plan-template | exercise | workout-plan | content
export async function uploadImage(kind, id, file) {
  const form = new FormData();
  form.append('image', file);
  const { data } = await api.put(`/admin/images/${kind}/${id}`, form, { timeout: 60000 });
  return data.data.image; // { url, publicId, width, height }
}
export async function removeImage(kind, id) {
  await api.delete(`/admin/images/${kind}/${id}`);
}

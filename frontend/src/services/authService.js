import { api } from './api.js';
import { clearCsrfToken, setCsrfToken } from './csrf.js';

// Each function returns the user and keeps the in-memory CSRF token up to date.
function unpack(response) {
  const { user, csrfToken } = response.data.data;
  setCsrfToken(csrfToken);
  return user;
}

export const fetchCurrentUser = async () => unpack(await api.get('/auth/me'));
export const loginUser = async (values) => unpack(await api.post('/auth/login', values));
export const registerUser = async (values) => unpack(await api.post('/auth/register', values));

export async function logoutUser() {
  await api.post('/auth/logout');
  clearCsrfToken();
}

export async function changePassword(values) {
  const { data } = await api.patch('/auth/password', values);
  setCsrfToken(data.data.csrfToken); // the session was re-issued
}

export async function logoutAllDevices() {
  await api.post('/auth/logout-all');
  clearCsrfToken();
}

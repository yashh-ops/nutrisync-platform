import { api } from './api.js';
import { clearCsrfToken, setCsrfToken } from './csrf.js';

function unpack(response) {
  const { admin, csrfToken } = response.data.data;
  setCsrfToken(csrfToken);
  return admin;
}

export const fetchCurrentAdmin = async () => unpack(await api.get('/admin/auth/me'));
export const loginAdmin = async (values) => unpack(await api.post('/admin/auth/login', values));

export async function logoutAdmin() {
  await api.post('/admin/auth/logout');
  clearCsrfToken();
}

import apiClient from './client.js';

export async function registerAccount(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data.data;
}

export async function loginAccount(payload) {
  const response = await apiClient.post('/auth/login', payload);
  return response.data.data;
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data.data.user;
}

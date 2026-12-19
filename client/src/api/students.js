import apiClient from './client.js';

export async function getStudents(params = {}, config = {}) {
  const response = await apiClient.get('/students', { ...config, params });
  return response.data.data;
}

export async function getStudent(id) {
  const response = await apiClient.get(`/students/${encodeURIComponent(id)}`);
  return response.data.data.student;
}

export async function createStudent(payload) {
  const response = await apiClient.post('/students', payload);
  return response.data.data.student;
}

export async function updateStudent(id, payload) {
  const response = await apiClient.put(`/students/${encodeURIComponent(id)}`, payload);
  return response.data.data.student;
}

export async function deleteStudent(id) {
  const response = await apiClient.delete(`/students/${encodeURIComponent(id)}`);
  return response.data;
}

export async function getStudentStats() {
  const response = await apiClient.get('/students/stats');
  return response.data.data;
}

import { API_BASE_URL } from '../api/client.js';

export function getApiErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.';
  }
  if (error.request) {
    return `Unable to reach the local API at ${API_BASE_URL}. Check that the server is running and MongoDB is available.`;
  }
  return error.message || 'An unexpected error occurred.';
}

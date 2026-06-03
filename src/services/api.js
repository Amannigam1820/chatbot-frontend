import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer demo-user',
  },
  timeout: 60000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = {
      status: error.response?.status,
      message:
        error.response?.data?.error ||
        error.response?.data?.message ||
        (error.code === 'ECONNABORTED'
          ? 'Request timed out. Please try again.'
          : error.message === 'Network Error'
            ? 'Unable to reach the server. Check that the backend is running.'
            : 'Something went wrong. Please try again.'),
      details: error.response?.data?.details || null,
    };
    return Promise.reject(normalized);
  }
);

export async function sendChatRequest(payload) {
  const { data } = await api.post('/chat', payload);
  return data;
}

export async function checkHealth() {
  const { data } = await api.get('/health');
  return data;
}

export default api;

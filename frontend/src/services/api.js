import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'),
  updateRole: (id, role) => api.patch(`/auth/users/${id}/role`, { role }),
  toggleStatus: (id) => api.patch(`/auth/users/${id}/toggle`),
};

// ── Leads ─────────────────────────────────────────────
export const leadsAPI = {
  create: (data) => api.post('/leads', data),
  getAll: (params) => api.get('/leads', { params }),
  getById: (id) => api.get(`/leads/${id}`),
  update: (id, data) => api.put(`/leads/${id}`, data),
  delete: (id) => api.delete(`/leads/${id}`),
};

// ── Activities ────────────────────────────────────────
export const activitiesAPI = {
  create: (data) => api.post('/activities', data),
  getByLead: (leadId) => api.get(`/activities/${leadId}`),
};

// ── Dashboard ─────────────────────────────────────────
export const dashboardAPI = {
  getStats: () => api.get('/dashboard'),
};

export default api;

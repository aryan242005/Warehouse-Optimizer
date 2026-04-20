import axios from 'axios'

// When using Vite proxy, use relative path '/api'
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

// ── Packages ─────────────────────────────────────────────────────
export const packagesApi = {
  getAll: (params = {}) => api.get('/packages', { params }),
  getById: (id) => api.get(`/packages/${id}`),
  create: (data) => api.post('/packages', data),
  update: (id, data) => api.put(`/packages/${id}`, data),
  delete: (id) => api.delete(`/packages/${id}`),
  getStats: () => api.get('/packages/stats'),
}

// ── Optimization ─────────────────────────────────────────────────
export const optimizationApi = {
  // Run a single algorithm: { maxCapacity, algorithm }
  run: (payload) => api.post('/optimize', payload),

  // Compare all 3 algorithms: { maxCapacity }
  compareAll: (maxCapacity) => api.post('/optimize/compare', { maxCapacity }),

  // History of last 10 runs
  getHistory: () => api.get('/optimize/history'),
}

export default api

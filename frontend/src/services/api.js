import axios from 'axios'

const rawApiUrl = String(import.meta.env.VITE_API_URL || '').trim()
const API_URL = rawApiUrl ? rawApiUrl.replace(/\/+$/, '') : '/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const productService = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`)
}

export const orderService = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data)
}

export const adminService = {
  getSummary: () => api.get('/admin/summary'),
  getUsers: () => api.get('/admin/users'),
  getProducts: () => api.get('/admin/products'),
  createUser: (payload) => api.post('/admin/users', payload),
  updateUser: (id, payload) => api.put(`/admin/users/${id}`, payload),
  updateRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateProductVisibility: (id, active) => api.put(`/admin/products/${id}/visibility`, { active }),
  getOrders: () => api.get('/admin/orders'),
  updateOrderStatus: (id, payload) => api.put(`/admin/orders/${id}/status`, payload)
}

export const userService = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (payload) => api.put('/users/me', payload)
}

export const supportService = {
  askBot: (message) => api.post('/support/bot', { message }),
  getMyThread: () => api.get('/support/thread'),
  sendMyMessage: (message) => api.post('/support/thread/messages', { message }),
  getThreads: () => api.get('/support/threads'),
  getThread: (id) => api.get(`/support/threads/${id}`),
  sendThreadMessage: (id, message) => api.post(`/support/threads/${id}/messages`, { message })
}

export const siteContentService = {
  getHomepage: () => api.get('/site-content/homepage'),
  updateHomepage: (payload) => api.put('/site-content/homepage', payload)
}

export const analyticsService = {
  registerVisit: (payload) => api.post('/analytics/visit', payload),
  registerProductView: (id) => api.post(`/analytics/products/${id}/view`)
}

export default api

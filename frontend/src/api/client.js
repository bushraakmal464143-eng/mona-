import axios from 'axios'

import { SESSION_STORAGE_KEY } from '../context/authContextObject'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const rawSession = localStorage.getItem(SESSION_STORAGE_KEY)

  if (rawSession) {
    try {
      const { token } = JSON.parse(rawSession)

      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  }

  return config
})

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
}

export const casesApi = {
  getAll: () => api.get('/cases'),
  getOne: (id) => api.get(`/cases/${id}`),
  create: (payload) => api.post('/cases', payload),
  update: (id, payload) => api.put(`/cases/${id}`, payload),
  remove: (id) => api.delete(`/cases/${id}`),
}

export default api

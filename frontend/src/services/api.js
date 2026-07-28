import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 90000,
  headers: { 'Content-Type': 'application/json' },
})

// ── REQUEST interceptor: attach token on EVERY request (FIXED) ───────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jn_token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── RESPONSE interceptor: auto-refresh on 401 ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('jn_refresh')
      if (refresh) {
        try {
          const res = await axios.post('/api/v1/auth/refresh', { refresh_token: refresh })
          const { access_token, refresh_token } = res.data
          localStorage.setItem('jn_token',   access_token)
          localStorage.setItem('jn_refresh', refresh_token)
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
          original.headers['Authorization'] = `Bearer ${access_token}`
          return api(original)
        } catch {
          // FIXED: remove only auth keys, not all localStorage
          localStorage.removeItem('jn_token')
          localStorage.removeItem('jn_refresh')
          localStorage.removeItem('jn_user')
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ── Feature-specific service functions ───────────────────────────────────────

export const legalService = {
  query:         (data) => api.post('/legal/query',         data),
  riskScan:      (data) => api.post('/legal/risk-scan',      data),
  navigationMap: (data) => api.post('/legal/navigation-map', data),
}

export const documentService = {
  upload:    (formData) => api.post('/documents/upload',   formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  get:       (id)       => api.get(`/documents/${id}`),
  list:      (params)   => api.get('/documents/',          { params }),
  delete:    (id)       => api.delete(`/documents/${id}`),
  fakeCheck: (id)       => api.post(`/documents/${id}/fake-check`),
  scanText:  (data)     => api.post('/documents/scan-text', data),
}

export const caseService = {
  create:      (data)      => api.post('/cases/',           data),
  list:        (params)    => api.get('/cases/',            { params }),
  get:         (id)        => api.get(`/cases/${id}`),
  update:      (id, data)  => api.put(`/cases/${id}`,       data),
  delete:      (id)        => api.delete(`/cases/${id}`),
  addTimeline: (id, data)  => api.post(`/cases/${id}/timeline`, data),
}

export const userService = {
  getProfile:     ()       => api.get('/users/me'),
  updateProfile:  (data)   => api.put('/users/me',                   data),
  changePassword: (data)   => api.post('/users/me/change-password',  data),
  getStats:       ()       => api.get('/users/me/stats'),
}

export const systemService = {
  getAiHealth: () => axios.get('/api/health/ai'),
}

export const interviewService = {
  start:   (data)         => api.post('/interview/start',              data),
  respond: (data)         => api.post('/interview/respond',            data),
  report:  (interview_id) => api.get(`/interview/report/${interview_id}`),
  history: ()             => api.get('/interview/history'),
}

export const evidenceService = {
  upload:   (formData)    => api.post('/evidence/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  list:     (case_id)     => api.get(`/evidence/${case_id}`),
  getItem:  (id)          => api.get(`/evidence/item/${id}`),
  delete:   (id)          => api.delete(`/evidence/item/${id}`),
}

export const companionService = {
  translate:        (data)    => api.post('/companion/translate',          data),
  emergency:        (data)    => api.post('/companion/emergency',          data),
  emergencyHistory: ()        => api.get('/companion/emergency/history'),
  addMemory:        (data)    => api.post('/companion/memory/add',         data),
  getMemory:        (case_id) => api.get(`/companion/memory/${case_id}`),
}

export const departmentRouterService = {
  analyze: (data) => api.post('/router/analyze',  data),
  history: ()     => api.get('/router/history'),
}

export const schemeAdvisorService = {
  recommend: (data) => api.post('/schemes/recommend', data),
}

export const applicationService = {
  getTypes:     ()         => api.get('/applications/types'),
  getQuestions: (docType)  => api.get(`/applications/questions/${docType}`),
  generate:     (data)     => api.post('/applications/generate', data),
  history:      ()         => api.get('/applications/history'),
}

export const courtPrepService = {
  analyze: (data) => api.post('/court-prep/analyze', data),
  history: ()     => api.get('/court-prep/history'),
}


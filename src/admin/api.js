import axios from 'axios'

let activeRequests = 0
const emitLoading = (loading) => window.dispatchEvent(new CustomEvent('tharaka:loading', { detail: { loading } }))

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1'}`,
  headers: { Accept: 'application/json' },
})
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tharaka_admin_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  if (!config.skipGlobalLoading) {
    activeRequests += 1
    emitLoading(true)
    config.__emeTracksLoading = true
  }
  return config
})

const finishLoading = (config) => {
  if (config?.__emeTracksLoading) {
    activeRequests = Math.max(0, activeRequests - 1)
    emitLoading(activeRequests > 0)
  }
}

api.interceptors.response.use(
  (response) => { finishLoading(response.config); return response },
  (error) => { finishLoading(error.config); return Promise.reject(error) }
)

export const payload = (response) => response?.data?.data ?? response?.data ?? null
export default api

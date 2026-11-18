import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

// Request interceptor — cookies are sent automatically with withCredentials
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// Response interceptor — on 401, clear auth and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const reqUrl = error.config?.url || ''
      const isAuthCheck = reqUrl.includes('/auth/me') || reqUrl.includes('/auth/login')
      const isCustomerOrPublic =
        reqUrl.includes('/customer/') ||
        reqUrl.includes('/orders/') ||
        reqUrl.includes('/bookings/')
      const isAdminArea = window.location.pathname.startsWith('/admin')
      const isOnLoginPage = window.location.pathname.startsWith('/admin/login')
      if (!isAuthCheck && !isCustomerOrPublic && isAdminArea && !isOnLoginPage) {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

import axios from 'axios'

const API_BASE_URL = window.APP_CONFIG?.API_BASE_URL || ''

const api = axios.create({
 baseURL:   API_BASE_URL
 // baseURL: 'orientaltextileindonesia.com'
 // baseURL: 'http://192.168.100.19:3000'
})

// 🔐 auto kirim token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }

  return config
})

// 🔓 auto logout kalau token invalid
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/'
    }
    return Promise.reject(error)
  }
)

export default api
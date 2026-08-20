import apiClient from './apiClient.js'
import { clearTokens, getRefreshToken, setTokens } from '../utils/tokenStorage.js'

export async function registerUser({ username, email, password }) {
  const { data } = await apiClient.post('/auth/register', { username, email, password })
  return data
}

export async function loginUser({ email, password }) {
  const { data } = await apiClient.post('/auth/login', { email, password })
  setTokens(data)
  return data
}

export async function fetchProfile() {
  const { data } = await apiClient.get('/auth/profile')
  return data
}

export async function logoutUser() {
  const refreshToken = getRefreshToken()
  try {
    if (refreshToken) {
      await apiClient.post('/auth/logout', { refresh_token: refreshToken })
    }
  } finally {
    clearTokens()
  }
}
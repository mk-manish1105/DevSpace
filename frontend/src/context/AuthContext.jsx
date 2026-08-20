import { createContext, useEffect, useState } from 'react'
import { fetchProfile, loginUser, logoutUser, registerUser } from '../services/authService.js'
import { getAccessToken } from '../utils/tokenStorage.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function bootstrap() {
      const token = getAccessToken()
      if (!token) {
        setLoading(false)
        return
      }
      try {
        const profile = await fetchProfile()
        setUser(profile)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    bootstrap()
  }, [])

  async function login(credentials) {
    await loginUser(credentials)
    const profile = await fetchProfile()
    setUser(profile)
    return profile
  }

  async function register(details) {
    return registerUser(details)
  }

  async function logout() {
    await logoutUser()
    setUser(null)
  }

  const value = { user, loading, login, register, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
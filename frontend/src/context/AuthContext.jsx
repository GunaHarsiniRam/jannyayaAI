import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore session from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('jn_user')
    const token  = localStorage.getItem('jn_token')
    if (stored && token) {
      setUser(JSON.parse(stored))
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    _persist(res.data)
    return res.data
  }, [])

  const register = useCallback(async (data) => {
    const res = await api.post('/auth/register', data)
    _persist(res.data)
    return res.data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('jn_token')
    localStorage.removeItem('jn_refresh')
    localStorage.removeItem('jn_user')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }, [])

  function _persist(data) {
    localStorage.setItem('jn_token',   data.access_token)
    localStorage.setItem('jn_refresh', data.refresh_token)
    const userInfo = {
      id:                  data.user_id,
      name:                data.name,
      email:               data.email,
      language_preference: data.language_preference,
    }
    localStorage.setItem('jn_user', JSON.stringify(userInfo))
    api.defaults.headers.common['Authorization'] = `Bearer ${data.access_token}`
    setUser(userInfo)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

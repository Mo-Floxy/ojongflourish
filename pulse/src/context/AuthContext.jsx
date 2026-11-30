import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true

    apiRequest('/auth/me')
      .then((data) => {
        if (active) {
          setUser(data.user)
          setStatus('ready')
        }
      })
      .catch((error) => {
        if (!active) return
        setUser(null)
        setStatus(error.status === 401 ? 'ready' : 'unavailable')
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    })
    setUser(data.user)
    setStatus('ready')
    return data.user
  }, [])

  const register = useCallback(async (details) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: details,
    })
    setUser(data.user)
    setStatus('ready')
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } finally {
      setUser(null)
      setStatus('ready')
    }
  }, [])

  const updateProfile = useCallback(async (details) => {
    const data = await apiRequest('/profile/me', {
      method: 'PUT',
      body: details,
    })
    setUser(data.user)
    return data.user
  }, [])

  const changePassword = useCallback(async (passwords) => {
    return apiRequest('/auth/password', {
      method: 'POST',
      body: passwords,
    })
  }, [])

  const value = useMemo(
    () => ({ user, status, login, register, logout, updateProfile, changePassword }),
    [user, status, login, register, logout, updateProfile, changePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider.')
  return context
}

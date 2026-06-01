import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { getToken, saveToken, deleteToken, getDriver, saveDriver, deleteDriver } from '@/lib/storage'
import { Driver } from '@/lib/types'

interface AuthContextType {
  token: string | null
  driver: Driver | null
  loading: boolean
  login: (token: string, driver: Driver) => Promise<void>
  logout: () => Promise<void>
  setDriver: (d: Driver) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null)
  const [driver, setDriverState] = useState<Driver | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      const [t, d] = await Promise.all([getToken(), getDriver()])
      setToken(t)
      setDriverState(d)
      setLoading(false)
    })()
  }, [])

  const login = async (t: string, d: Driver) => {
    await Promise.all([saveToken(t), saveDriver(d)])
    setToken(t)
    setDriverState(d)
  }

  const logout = async () => {
    await Promise.all([deleteToken(), deleteDriver()])
    setToken(null)
    setDriverState(null)
  }

  const setDriver = (d: Driver) => {
    setDriverState(d)
    saveDriver(d)
  }

  return (
    <AuthContext.Provider value={{ token, driver, loading, login, logout, setDriver }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

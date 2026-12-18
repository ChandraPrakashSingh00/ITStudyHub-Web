import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, tokenStore, setUnauthorizedHandler } from '../api/client'
import { AuthContext } from './authContext'

const STAFF_ROLES = ['teacher', 'admin']

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // Without a saved token there is nothing to check, so we are ready right away
  const [ready, setReady] = useState(() => !tokenStore.get())

  // Restore the session from the saved token
  useEffect(() => {
    if (!tokenStore.get()) return
    api
      .get('/auth/me')
      .then(setUser, () => tokenStore.clear())
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear()
      setUser(null)
    })
  }, [])

  // Save a { token, user } answer from the server (login, register, Google, password reset)
  const setSession = useCallback(({ token, user }) => {
    tokenStore.set(token)
    setUser(user)
    return user
  }, [])

  const login = useCallback(
    async (email, password) => setSession(await api.post('/auth/login', { email, password })),
    [setSession]
  )

  const register = useCallback(async (data) => setSession(await api.post('/auth/register', data)), [setSession])

  const loginWithGoogle = useCallback(
    async (credential) => setSession(await api.post('/auth/google', { credential })),
    [setSession]
  )

  const logout = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      ready,
      isAdmin: user?.role === 'admin',
      isStaff: STAFF_ROLES.includes(user?.role),
      login,
      register,
      loginWithGoogle,
      setSession,
      logout,
      setUser,
    }),
    [user, ready, login, register, loginWithGoogle, setSession, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

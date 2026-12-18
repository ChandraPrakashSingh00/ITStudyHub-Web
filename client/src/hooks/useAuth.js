import { useContext } from 'react'
import { AuthContext } from '../context/authContext'

// { user, ready, isAdmin, isStaff, login, register, loginWithGoogle, setSession, logout, setUser }
export function useAuth() {
  return useContext(AuthContext)
}

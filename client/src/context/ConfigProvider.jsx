import { useMemo } from 'react'
import { useApi } from '../hooks/useApi'
import { ConfigContext } from './configContext'

// Loads GET /api/auth/config once, so pages know whether Google login, email, AI and payments are turned on
export default function ConfigProvider({ children }) {
  const { data } = useApi('/auth/config')
  const value = useMemo(
    () => ({
      googleClientId: data?.googleClientId ?? null,
      emailEnabled: Boolean(data?.emailEnabled),
      aiEnabled: Boolean(data?.aiEnabled),
      paymentsEnabled: Boolean(data?.paymentsEnabled),
      paymentMode: data?.paymentMode ?? null, // 'upi', 'razorpay' or null
      maxFileSizeMb: data?.maxFileSizeMb ?? 20,
      loaded: Boolean(data),
    }),
    [data]
  )
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
}

import { createContext } from 'react'

// Optional server features: { googleClientId, emailEnabled, aiEnabled, loaded }
export const ConfigContext = createContext({ googleClientId: null, emailEnabled: false, aiEnabled: false, loaded: false })

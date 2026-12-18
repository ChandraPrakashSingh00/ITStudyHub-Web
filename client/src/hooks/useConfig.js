import { useContext } from 'react'
import { ConfigContext } from '../context/configContext'

// { googleClientId, emailEnabled, aiEnabled, loaded }
export function useConfig() {
  return useContext(ConfigContext)
}

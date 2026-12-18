import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useConfig } from '../hooks/useConfig'
import { ErrorMessage } from './ui'

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client'
let scriptPromise

function loadGoogleScript() {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = resolve
    script.onerror = () => {
      scriptPromise = null
      reject(new Error('Could not load Google sign-in'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

// "Continue with Google" button. Renders nothing unless the server has GOOGLE_CLIENT_ID set.
export default function GoogleButton({ text = 'continue_with' }) {
  const { googleClientId } = useConfig()
  const { loginWithGoogle } = useAuth()
  const ref = useRef(null)
  const [error, setError] = useState(null)

  const onCredential = useEffectEvent(async (response) => {
    setError(null)
    try {
      await loginWithGoogle(response.credential) // GuestOnly redirects once the user is set
    } catch (err) {
      setError(err)
    }
  })

  useEffect(() => {
    if (!googleClientId) return
    let cancelled = false
    loadGoogleScript().then(
      () => {
        if (cancelled || !ref.current || !window.google?.accounts?.id) return
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => onCredential(response),
        })
        window.google.accounts.id.renderButton(ref.current, {
          theme: document.documentElement.dataset.theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text,
          shape: 'pill',
          width: Math.min(ref.current.offsetWidth || 360, 400),
        })
      },
      (err) => !cancelled && setError(err)
    )
    return () => {
      cancelled = true
    }
  }, [googleClientId, text])

  if (!googleClientId) return null
  return (
    <>
      <ErrorMessage error={error} />
      <div ref={ref} className="google-btn" />
      <div className="divider">or use your email</div>
    </>
  )
}

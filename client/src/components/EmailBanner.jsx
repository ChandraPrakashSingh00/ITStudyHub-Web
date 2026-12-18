import { useState } from 'react'
import { MailWarning, X } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useConfig } from '../hooks/useConfig'
import { useToast } from '../hooks/useToast'

const DISMISS_KEY = 'itstudyhub_hide_verify'

// Gentle reminder for accounts that have not confirmed their email. Never blocks anything.
export default function EmailBanner() {
  const { user } = useAuth()
  const { emailEnabled } = useConfig()
  const toast = useToast()
  const [hidden, setHidden] = useState(() => sessionStorage.getItem(DISMISS_KEY) === '1')
  const [sending, setSending] = useState(false)

  if (!user || user.emailVerified || hidden) return null

  async function resend() {
    setSending(true)
    try {
      const res = await api.post('/auth/resend-verification')
      toast.success(emailEnabled ? res.message : 'Email is not set up on this server: the link was printed in the server console')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSending(false)
    }
  }

  function hide() {
    sessionStorage.setItem(DISMISS_KEY, '1')
    setHidden(true)
  }

  return (
    <div className="banner" role="status">
      <div className="container banner-inner">
        <MailWarning size={18} />
        <span className="spacer">
          Please verify your email <strong>{user.email}</strong>. It lets you reset your password if you forget it.
        </span>
        <button type="button" className="btn btn-sm btn-secondary" onClick={resend} disabled={sending}>
          {sending ? 'Sending...' : 'Send link again'}
        </button>
        <button type="button" className="btn btn-ghost btn-icon" onClick={hide} aria-label="Hide for now">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

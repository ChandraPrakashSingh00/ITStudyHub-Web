import { GraduationCap } from 'lucide-react'

// Shared frame for the small auth pages (forgot / reset password, verify email)
export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="auth-page">
      <div className="card auth-card">
        <div className="card-body">
          <div className="auth-head">
            <div className="brand-mark">
              <GraduationCap size={24} />
            </div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

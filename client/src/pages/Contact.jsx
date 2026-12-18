import { useState } from 'react'
import { Link } from 'react-router'
import { Mail, Send, CircleCheck, Flag, Upload, MessageCircleQuestionMark } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import PageBanner from '../components/PageBanner'

const HELP = [
  {
    icon: Flag,
    tone: 'orange',
    title: 'Broken link or wrong file?',
    text: 'Tell us the resource name in the form. For a bad post in the doubt forum, use its flag button instead.',
  },
  {
    icon: MessageCircleQuestionMark,
    tone: 'blue',
    title: 'Stuck on a topic?',
    text: 'Ask in the doubt forum. Classmates and teachers answer there, and others can learn from it too.',
    link: { to: '/doubts', label: 'Open the doubt forum' },
  },
  {
    icon: Upload,
    tone: 'green',
    title: 'Want to share your notes?',
    text: 'Teachers can upload notes and papers directly. Students can send us a message and we will help.',
  },
]

const EMPTY = { name: '', email: '', subject: '', message: '' }

// Keyed on the signed-in user, so the name and email fill in once the session has loaded
function ContactForm({ user }) {
  const [form, setForm] = useState(() => ({ ...EMPTY, name: user?.name ?? '', email: user?.email ?? '' }))
  const [status, setStatus] = useState({ sending: false, error: '', done: '' })

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setStatus({ sending: true, error: '', done: '' })
    try {
      const res = await api.post('/contact', form)
      setStatus({ sending: false, error: '', done: res.message })
      setForm((f) => ({ ...EMPTY, name: f.name, email: f.email }))
    } catch (err) {
      setStatus({ sending: false, error: err.message, done: '' })
    }
  }

  return (
    <div className="card">
      <div className="card-body">
        {status.done ? (
          <div className="contact-done" role="status">
            <CircleCheck size={40} />
            <h2>Message sent</h2>
            <p>{status.done}</p>
            <button type="button" className="btn btn-secondary" onClick={() => setStatus({ sending: false, error: '', done: '' })}>
              Send another message
            </button>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            {status.error && (
              <div className="alert alert-error" role="alert">
                {status.error}
              </div>
            )}
            <div className="form-row">
              <div className="field">
                <label className="label" htmlFor="contact-name">
                  Your name
                </label>
                <input id="contact-name" className="input" value={form.name} onChange={update('name')} required maxLength={80} autoComplete="name" />
              </div>
              <div className="field">
                <label className="label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  required
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="field">
              <label className="label" htmlFor="contact-subject">
                Subject
              </label>
              <input
                id="contact-subject"
                className="input"
                value={form.subject}
                onChange={update('subject')}
                required
                maxLength={150}
                placeholder="e.g. Please add Compiler Design notes"
              />
            </div>
            <div className="field">
              <label className="label" htmlFor="contact-message">
                Message
              </label>
              <textarea
                id="contact-message"
                className="textarea"
                rows={6}
                value={form.message}
                onChange={update('message')}
                required
                minLength={10}
                maxLength={5000}
                placeholder="Tell us a bit more..."
              />
              <span className="hint">{form.message.length}/5000</span>
            </div>
            <div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={status.sending}>
                <Send size={17} /> {status.sending ? 'Sending...' : 'Send message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default function Contact() {
  useTitle('Contact us')
  const { user } = useAuth()

  return (
    <>
      <PageBanner
        icon={Mail}
        tone="orange"
        eyebrow="Contact"
        title="We'd love to hear from you"
        subtitle="Questions, feedback, a missing subject or a bug: send us a message and the team will get back to you."
      />

      <div className="contact-grid">
        <ContactForm key={user?._id ?? 'guest'} user={user} />

        <aside className="stack">
          {HELP.map(({ icon: Icon, tone, title, text, link }) => (
            <div key={title} className="card help-card">
              <span className={`group-icon tone-${tone}`}>
                <Icon size={18} />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
                {link && (
                  <Link to={link.to} className="small bold">
                    {link.label}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </aside>
      </div>
    </>
  )
}

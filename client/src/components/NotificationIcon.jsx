import { MessageSquare, CircleCheck, ThumbsUp, Megaphone, Flag, Sparkles, Bell, Mail, CreditCard } from 'lucide-react'

const ICONS = {
  answer: { icon: MessageSquare, tint: 'tint-primary' },
  accepted: { icon: CircleCheck, tint: 'tint-success' },
  upvote: { icon: ThumbsUp, tint: 'tint-info' },
  notice: { icon: Megaphone, tint: 'tint-warning' },
  report: { icon: Flag, tint: 'tint-danger' },
  'ai-answer': { icon: Sparkles, tint: 'tint-violet' },
  contact: { icon: Mail, tint: 'tint-info' },
  payment: { icon: CreditCard, tint: 'tint-success' },
}

export function NotificationIcon({ type }) {
  const { icon: Icon, tint } = ICONS[type] ?? { icon: Bell, tint: 'tint-primary' }
  return (
    <span className={`notif-icon ${tint}`}>
      <Icon size={16} />
    </span>
  )
}

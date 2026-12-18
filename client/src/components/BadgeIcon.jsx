import { Footprints, BookOpen, Play, Target, Trophy, CircleHelp, Heart, CircleCheck, Flame, Zap, Medal } from 'lucide-react'

const ICONS = {
  footprints: Footprints,
  book: BookOpen,
  play: Play,
  target: Target,
  trophy: Trophy,
  help: CircleHelp,
  heart: Heart,
  check: CircleCheck,
  flame: Flame,
  zap: Zap,
}

export default function BadgeIcon({ name, size = 22 }) {
  const Icon = ICONS[name] ?? Medal
  return <Icon size={size} />
}

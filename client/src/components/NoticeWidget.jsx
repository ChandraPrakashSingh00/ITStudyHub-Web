import { Link } from 'react-router'
import { Megaphone } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import NoticeItem from './NoticeItem'

// Latest notices (pinned first). Hidden when there are none.
export default function NoticeWidget({ limit = 3 }) {
  const { data } = useApi(`/notices?limit=${limit}`)
  if (!data?.items?.length) return null

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="row" style={{ gap: 8 }}>
          <Megaphone size={18} color="var(--warning)" /> Notice board
        </h2>
        <Link to="/notices" className="small">
          All notices
        </Link>
      </div>
      {data.items.map((n) => (
        <NoticeItem key={n._id} notice={n} />
      ))}
    </div>
  )
}

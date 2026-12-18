import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Megaphone } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../hooks/useAuth'
import { useTitle } from '../hooks/useTitle'
import NoticeItem from '../components/NoticeItem'
import { Loader, ErrorMessage, EmptyState, Pagination } from '../components/ui'

export default function Notices() {
  useTitle('Notice board')
  const { isStaff } = useAuth()
  const { hash } = useLocation()
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useApi(`/notices?page=${page}&limit=10`)

  // Opened from a notification (/notices#<id>): scroll to that notice
  useEffect(() => {
    if (!data || !hash) return
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [data, hash])

  return (
    <div style={{ maxWidth: 860 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Notice board</h1>
          <p className="page-subtitle">Announcements from teachers and admins: exams, deadlines and new material.</p>
        </div>
        {isStaff && (
          <Link to="/admin/notices" className="btn btn-primary">
            Manage notices
          </Link>
        )}
      </div>

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : data.items.length === 0 ? (
        <div className="card">
          <EmptyState icon={Megaphone} title="No notices yet" />
        </div>
      ) : (
        <>
          <div className="card">
            {data.items.map((n) => (
              <NoticeItem key={n._id} notice={n} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </div>
  )
}

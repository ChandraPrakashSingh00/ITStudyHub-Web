import { Link } from 'react-router'
import { FileText, ListChecks } from 'lucide-react'
import { colorFor, plural, subjectAbbr } from '../utils/format'

export function SubjectIcon({ subject, large }) {
  return (
    <span className={`subject-icon ${large ? 'lg' : ''}`} style={{ background: colorFor(subject.slug || subject.name) }}>
      {subjectAbbr(subject)}
    </span>
  )
}

export default function SubjectCard({ subject }) {
  return (
    <Link to={`/subjects/${subject.slug}`} className="card card-link">
      <div className="card-body subject-card">
        <div className="row">
          <SubjectIcon subject={subject} />
          <div className="spacer">
            <h3>{subject.name}</h3>
            {(subject.course || subject.semester) && (
              <div className="xs muted mt-1">
                {[subject.course, subject.semester && `Semester ${subject.semester}`].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>
        </div>
        <p className="clamp-2">{subject.description || 'Study material for this subject.'}</p>
        <div className="meta">
          <span>
            <FileText size={14} /> {plural(subject.resourceCount, 'resource')}
          </span>
          <span>
            <ListChecks size={14} /> {plural(subject.quizCount, 'quiz', 'quizzes')}
          </span>
        </div>
      </div>
    </Link>
  )
}

import { Link } from 'react-router'
import { ListChecks, Clock, ArrowRight, Lock } from 'lucide-react'
import { DifficultyBadge } from './ui'
import { plural } from '../utils/format'
import { PlanBadge } from './PlanBadge'

export default function QuizCard({ quiz }) {
  return (
    <div className="card">
      <div className="card-body quiz-card">
        <div className="row">
          {quiz.subject && <span className="badge badge-primary">{quiz.subject.name}</span>}
          <DifficultyBadge level={quiz.difficulty} />
          <PlanBadge tier={quiz.access} locked={quiz.locked} />
          {quiz.negativeMarking > 0 && <span className="badge badge-danger">-{quiz.negativeMarking} per wrong</span>}
        </div>
        <h3>{quiz.title}</h3>
        <p className="clamp-2">{quiz.description || 'Test what you know.'}</p>
        <div className="row">
          <div className="meta spacer">
            <span>
              <ListChecks size={14} /> {plural(quiz.questionCount, 'question')}
            </span>
            {quiz.durationMinutes && (
              <span>
                <Clock size={14} /> {quiz.durationMinutes} min
              </span>
            )}
          </div>
          {quiz.locked ? (
            <Link to="/pricing" className="btn btn-sm btn-primary">
              <Lock size={15} /> Unlock
            </Link>
          ) : (
            <Link to={`/quizzes/${quiz._id}`} className="btn btn-sm btn-primary">
              Start <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

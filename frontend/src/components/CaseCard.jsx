import { Link } from 'react-router-dom'

import StatusBadge from './StatusBadge'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function CaseCard({ caseItem, canModify, onDelete }) {
  return (
    <article className="case-card">
      {caseItem.imageUrl ? (
        <img
          alt={caseItem.title}
          className="case-card-image"
          src={caseItem.imageUrl}
        />
      ) : (
        <div className="case-card-image placeholder">Orthopedic Review</div>
      )}

      <div className="case-card-body">
        <div className="case-card-top">
          <span className={`severity-badge ${caseItem.severity.toLowerCase()}`}>
            {caseItem.severity}
          </span>
          <StatusBadge status={caseItem.status} />
        </div>

        <h3>{caseItem.title}</h3>
        <p className="case-card-copy">{caseItem.symptoms}</p>

        <dl className="case-metadata">
          <div>
            <dt>Pain area</dt>
            <dd>{caseItem.painArea}</dd>
          </div>
          <div>
            <dt>Possible issue</dt>
            <dd>{caseItem.suspectedCondition}</dd>
          </div>
          <div>
            <dt>Submitted by</dt>
            <dd>{caseItem.submittedBy}</dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDate(caseItem.createdAt)}</dd>
          </div>
        </dl>

        <div className="card-actions">
          <Link className="ghost-button" to={`/cases/${caseItem.id}`}>
            View
          </Link>
          {canModify && (
            <>
              <Link className="ghost-button" to={`/cases/${caseItem.id}/edit`}>
                Edit
              </Link>
              <button
                className="danger-button"
                type="button"
                onClick={() => onDelete(caseItem.id)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

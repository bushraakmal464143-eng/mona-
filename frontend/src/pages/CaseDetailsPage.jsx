import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { casesApi } from '../api/client'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../context/useAuth'

function formatDate(value) {
  return new Date(value).toLocaleString()
}

function getErrorMessage(error) {
  return error?.response?.data?.message || 'Unable to load this orthopedic case.'
}

export default function CaseDetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()
  const [caseItem, setCaseItem] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadCase = async () => {
      try {
        const response = await casesApi.getOne(id)
        setCaseItem(response.data)
      } catch (requestError) {
        setError(getErrorMessage(requestError))
      } finally {
        setIsLoading(false)
      }
    }

    loadCase()
  }, [id])

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Delete this orthopedic case submission permanently?',
    )

    if (!confirmed) {
      return
    }

    try {
      await casesApi.remove(id)
      navigate('/cases')
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          'Unable to delete this orthopedic case.',
      )
    }
  }

  if (isLoading) {
    return (
      <section className="page">
        <div className="empty-state">Loading case details...</div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="page">
        <div className="empty-state">
          <p>{error}</p>
          <Link className="ghost-button" to="/cases">
            Back to case board
          </Link>
        </div>
      </section>
    )
  }

  const canModify = caseItem.createdByUserId === user?.id

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <span className="section-tag">Case Details</span>
          <h2>{caseItem.title}</h2>
          <p>
            Submitted by {caseItem.submittedBy} on {formatDate(caseItem.createdAt)}.
          </p>
        </div>

        <div className="details-actions">
          <Link className="ghost-button" to="/cases">
            Back
          </Link>
          {canModify && (
            <>
              <Link className="ghost-button" to={`/cases/${caseItem.id}/edit`}>
                Edit
              </Link>
              <button className="danger-button" type="button" onClick={handleDelete}>
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div className="details-layout">
        <div className="details-panel">
          {caseItem.imageUrl ? (
            <img
              alt={caseItem.title}
              className="details-image"
              src={caseItem.imageUrl}
            />
          ) : (
            <div className="details-image placeholder">No reference image</div>
          )}
        </div>

        <div className="details-panel">
          <div className="details-grid">
            <div>
              <h3>Pain area</h3>
              <p>{caseItem.painArea}</p>
            </div>
            <div>
              <h3>Suspected condition</h3>
              <p>{caseItem.suspectedCondition}</p>
            </div>
            <div>
              <h3>Severity</h3>
              <p>{caseItem.severity}</p>
            </div>
            <div>
              <h3>Case status</h3>
              <StatusBadge status={caseItem.status} />
            </div>
            <div>
              <h3>Patient email</h3>
              <p>{caseItem.submitterEmail}</p>
            </div>
            <div>
              <h3>Last updated</h3>
              <p>{formatDate(caseItem.updatedAt)}</p>
            </div>
          </div>

          <div>
            <h3>Symptoms</h3>
            <p className="details-copy">{caseItem.symptoms}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

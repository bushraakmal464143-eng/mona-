import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { casesApi } from '../api/client'
import { CASE_STATUSES, DEFAULT_CASE_STATUS } from '../constants/caseStatus'

const defaultFormData = {
  title: '',
  painArea: '',
  symptoms: '',
  suspectedCondition: '',
  severity: 'Moderate',
  status: DEFAULT_CASE_STATUS,
  imageUrl: '',
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || fallback
}

export default function CaseFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const [formData, setFormData] = useState(defaultFormData)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(isEditMode)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const pageTitle = useMemo(
    () => (isEditMode ? 'Update orthopedic case' : 'Submit new orthopedic case'),
    [isEditMode],
  )

  useEffect(() => {
    if (!isEditMode) {
      return
    }

    const loadCase = async () => {
      try {
        const response = await casesApi.getOne(id)
        setFormData({
          title: response.data.title,
          painArea: response.data.painArea,
          symptoms: response.data.symptoms,
          suspectedCondition: response.data.suspectedCondition,
          severity: response.data.severity,
          status: response.data.status,
          imageUrl: response.data.imageUrl || '',
        })
      } catch (requestError) {
        setError(getErrorMessage(requestError, 'Unable to load this case.'))
      } finally {
        setIsLoading(false)
      }
    }

    loadCase()
  }, [id, isEditMode])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const requiredFields = [
      formData.title,
      formData.painArea,
      formData.symptoms,
      formData.suspectedCondition,
      formData.severity,
    ]

    if (requiredFields.some((value) => !value.trim())) {
      setError('Please complete all required fields before submitting.')
      return
    }

    if (
      formData.imageUrl &&
      !/^https?:\/\/.+/i.test(formData.imageUrl)
    ) {
      setError('Image URL must start with http:// or https://')
      return
    }

    try {
      setIsSubmitting(true)

      if (isEditMode) {
        await casesApi.update(id, formData)
      } else {
        const { status: _status, ...newCaseData } = formData
        await casesApi.create(newCaseData)
      }

      navigate('/cases')
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          isEditMode
            ? 'Unable to update orthopedic case.'
            : 'Unable to submit orthopedic case.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <section className="page">
        <div className="empty-state">Loading case details...</div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <span className="section-tag">
            {isEditMode ? 'Edit Case' : 'New Case'}
          </span>
          <h2>{pageTitle}</h2>
          <p>
            Describe symptoms clearly so the orthopedic doctor can review pain
            patterns, severity, and the suspected injury or illness.
          </p>
        </div>

        <Link className="ghost-button" to="/cases">
          Back to board
        </Link>
      </div>

      <form className="form-card case-form" onSubmit={handleSubmit}>
        <div className="two-column-grid">
          <label>
            Case title
            <input
              name="title"
              placeholder="Sharp shoulder pain after lifting"
              type="text"
              value={formData.title}
              onChange={handleChange}
            />
          </label>

          <label>
            Pain area
            <input
              name="painArea"
              placeholder="Left shoulder"
              type="text"
              value={formData.painArea}
              onChange={handleChange}
            />
          </label>

          <label>
            Suspected condition
            <input
              name="suspectedCondition"
              placeholder="Rotator cuff strain"
              type="text"
              value={formData.suspectedCondition}
              onChange={handleChange}
            />
          </label>

          <label>
            Severity
            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
            >
              <option value="Mild">Mild</option>
              <option value="Moderate">Moderate</option>
              <option value="Severe">Severe</option>
            </select>
          </label>

          {isEditMode && (
            <label>
              Case status
              <select name="status" value={formData.status} onChange={handleChange}>
                {CASE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <span className="field-hint">
                Update status as the case moves through review, referral, or follow-up.
              </span>
            </label>
          )}

          <label>
            Image URL (optional)
            <input
              name="imageUrl"
              placeholder="https://example.com/xray.jpg"
              type="url"
              value={formData.imageUrl}
              onChange={handleChange}
            />
          </label>
        </div>

        <label>
          Symptoms and case notes
          <textarea
            name="symptoms"
            placeholder="Explain pain level, stiffness, swelling, when it started, and what activities make it worse."
            rows="8"
            value={formData.symptoms}
            onChange={handleChange}
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting
            ? isEditMode
              ? 'Saving changes...'
              : 'Submitting case...'
            : isEditMode
              ? 'Save changes'
              : 'Submit case'}
        </button>
      </form>
    </section>
  )
}

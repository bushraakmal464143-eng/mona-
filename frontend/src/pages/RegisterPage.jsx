import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { authApi } from '../api/client'
import { images } from '../assets/images'
import PageBanner from '../components/PageBanner'
import { useAuth } from '../context/useAuth'

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    'Something went wrong while creating your account.'
  )
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const { saveSession } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const emailIsValid = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email || ''),
    [formData.email],
  )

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

    if (!formData.name || !formData.email || !formData.password) {
      setError('All fields are required.')
      return
    }

    if (!emailIsValid) {
      setError('Please enter a valid email address.')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    try {
      setIsSubmitting(true)
      const response = await authApi.register(formData)
      saveSession(response.data)
      navigate('/cases')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner
        image={images.kneeCare}
        size="compact"
        subtitle="Create an account to submit symptoms, describe pain areas, and keep your medical information organized."
        tag="New patient"
        title="Start your orthopedic intake journey."
      />

      <section className="page auth-page">
        <div className="auth-form-wrap centered">
          <div className="form-intro compact">
            <span className="section-tag">Registration</span>
            <h2>Create your patient account</h2>
            <p>Sign up to submit and manage your orthopedic case submissions.</p>
          </div>

          <form className="form-card" onSubmit={handleSubmit}>
            <label>
              Full name
              <input
                name="name"
                placeholder="Sania Ahmad"
                type="text"
                value={formData.name}
                onChange={handleChange}
              />
            </label>

            <label>
              Email address
              <input
                name="email"
                placeholder="patient@example.com"
                type="email"
                value={formData.email}
                onChange={handleChange}
              />
            </label>

            <label>
              Password
              <input
                name="password"
                placeholder="At least 8 characters"
                type="password"
                value={formData.password}
                onChange={handleChange}
              />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button className="primary-button full-width" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Creating account...' : 'Register'}
            </button>

            <p className="helper-copy">
              Already have an account? <Link to="/login">Log in here</Link>.
            </p>
          </form>
        </div>
      </section>
    </>
  )
}

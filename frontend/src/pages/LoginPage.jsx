import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'

import { authApi } from '../api/client'
import { images } from '../assets/images'
import PageBanner from '../components/PageBanner'
import { useAuth } from '../context/useAuth'

function getErrorMessage(error) {
  return error?.response?.data?.message || 'Unable to log in right now.'
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { saveSession } = useAuth()
  const [formData, setFormData] = useState({
    email: 'demo@orthocare.local',
    password: 'OrthoPass123!',
  })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const nextPath = location.state?.from || '/cases'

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

    if (!formData.email || !formData.password) {
      setError('Email and password are required.')
      return
    }

    try {
      setIsSubmitting(true)
      const response = await authApi.login(formData)
      saveSession(response.data)
      navigate(nextPath)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageBanner
        image={images.clinic}
        size="compact"
        subtitle="Log in to review submissions, update symptom details, and track your case status."
        tag="Welcome back"
        title="Your orthopedic cases, securely managed."
      />

      <section className="page auth-page">
        <div className="auth-form-wrap centered">
          <div className="form-intro compact">
            <span className="section-tag">Patient Login</span>
            <h2>Sign in to your account</h2>
            <p>Use your credentials to access the orthopedic intake dashboard.</p>
          </div>

          <form className="form-card" onSubmit={handleSubmit}>
            <label>
              Email address
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
              />
            </label>

            <label>
              Password
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
              />
            </label>

            {error && <p className="form-error">{error}</p>}

            <button className="primary-button full-width" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>

            <div className="demo-card">
              <strong>Demo account</strong>
              <p>Email: demo@orthocare.local</p>
              <p>Password: OrthoPass123!</p>
            </div>

            <p className="helper-copy">
              Need an account? <Link to="/register">Create one here</Link>.
            </p>
          </form>
        </div>
      </section>
    </>
  )
}

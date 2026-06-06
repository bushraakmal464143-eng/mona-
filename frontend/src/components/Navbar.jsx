import { NavLink, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/useAuth'

function linkClassName({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link'
}

export default function Navbar() {
  const navigate = useNavigate()
  const { isAuthenticated, logout, user } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="site-header">
      <NavLink className="brand" to="/">
        <span className="brand-badge">OC</span>
        <div>
          <strong>OrthoCare Clinic</strong>
          <p>Orthopedic case intake portal</p>
        </div>
      </NavLink>

      <nav className="site-nav">
        <NavLink className={linkClassName} to="/">
          Home
        </NavLink>
        {isAuthenticated && (
          <NavLink className={linkClassName} to="/cases">
            Cases
          </NavLink>
        )}
        {isAuthenticated && (
          <NavLink className={linkClassName} to="/cases/new">
            Submit Case
          </NavLink>
        )}
        {!isAuthenticated && (
          <>
            <NavLink className={linkClassName} to="/register">
              Register
            </NavLink>
            <NavLink className={linkClassName} to="/login">
              Login
            </NavLink>
          </>
        )}
      </nav>

      <div className="nav-actions">
        {isAuthenticated ? (
          <>
            <div className="user-chip">
              <span className="status-dot" />
              <div>
                <strong>{user?.name}</strong>
                <p>{user?.email}</p>
              </div>
            </div>
            <button className="ghost-button" type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <NavLink className="primary-button small-button" to="/register">
            Start intake
          </NavLink>
        )}
      </div>
    </header>
  )
}

import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="brand-badge">OC</span>
          <div>
            <strong>OrthoCare Clinic</strong>
            <p>Expert orthopedic care, simplified intake.</p>
          </div>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/register">Register</Link>
          <Link to="/login">Login</Link>
        </div>

        <p className="footer-copy">
          &copy; {new Date().getFullYear()} OrthoCare Clinic. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

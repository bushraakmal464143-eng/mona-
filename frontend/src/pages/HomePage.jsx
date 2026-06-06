import { Link } from 'react-router-dom'

import { images } from '../assets/images'
import PageBanner from '../components/PageBanner'
import { useAuth } from '../context/useAuth'

const specialties = [
  {
    title: 'Joint & Knee Care',
    description:
      'Report stiffness, swelling, or pain in knees, hips, and shoulders for specialist review.',
    image: images.kneeCare,
  },
  {
    title: 'Spine & Back',
    description:
      'Describe back pain, posture issues, or nerve symptoms so your case is triaged quickly.',
    image: images.spineCare,
  },
  {
    title: 'Sports Injuries',
    description:
      'Track sprains, fractures, and mobility limits from training or daily activity.',
    image: images.sportsInjury,
  },
]

const steps = [
  {
    number: '01',
    title: 'Create your account',
    text: 'Register in minutes with your name and email to access the secure patient portal.',
  },
  {
    number: '02',
    title: 'Submit your symptoms',
    text: 'Fill in pain area, severity, suspected condition, and optional scan references.',
  },
  {
    number: '03',
    title: 'Doctor review',
    text: 'The orthopedic team reviews your case and updates status on your dashboard.',
  },
  {
    number: '04',
    title: 'Update anytime',
    text: 'Edit or remove your submission whenever your symptoms or mobility change.',
  },
]

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <>
      <PageBanner
        image={images.hero}
        size="large"
        subtitle="OrthoCare connects you directly with our orthopedic team. Share pain areas, mobility concerns, and medical details in one secure, easy-to-use portal."
        tag="Trusted Orthopedic Intake"
        title="Professional care starts with a clear picture of your symptoms."
      >
        <div className="hero-actions">
          <Link className="primary-button" to={isAuthenticated ? '/cases' : '/register'}>
            {isAuthenticated ? 'View my cases' : 'Get started free'}
          </Link>
          <Link className="ghost-button light" to={isAuthenticated ? '/cases/new' : '/login'}>
            {isAuthenticated ? 'Submit new case' : 'Patient login'}
          </Link>
        </div>
      </PageBanner>

      <section className="stats-bar">
        <div className="stat-item">
          <strong>24/7</strong>
          <span>Secure portal access</span>
        </div>
        <div className="stat-item">
          <strong>15+</strong>
          <span>Years of orthopedic expertise</span>
        </div>
        <div className="stat-item">
          <strong>4-step</strong>
          <span>Simple intake workflow</span>
        </div>
        <div className="stat-item">
          <img alt="Lead orthopedic specialist" className="stat-avatar" src={images.doctor} />
          <span>Board-certified specialists</span>
        </div>
      </section>

      <section className="page-section">
        <div className="section-header">
          <span className="section-tag">Our Specialties</span>
          <h2>Comprehensive orthopedic support</h2>
          <p>
            Whether you are recovering from an injury or managing chronic joint pain,
            our intake system helps you communicate clearly before your visit.
          </p>
        </div>

        <div className="specialty-grid">
          {specialties.map((item) => (
            <article className="specialty-card" key={item.title}>
              <img alt={item.title} className="specialty-image" src={item.image} />
              <div className="specialty-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="page-section split-section">
        <div className="split-copy">
          <span className="section-tag">How It Works</span>
          <h2>From symptoms to specialist review</h2>
          <p>
            Our streamlined process ensures your orthopedic team receives structured,
            actionable information before your appointment.
          </p>

          <div className="steps-list">
            {steps.map((step) => (
              <div className="step-item" key={step.number}>
                <span className="step-number">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="split-visual">
          <img alt="Modern orthopedic clinic interior" className="split-image" src={images.clinic} />
          <div className="split-badge">
            <img alt="Medical imaging review" className="split-badge-image" src={images.imaging} />
            <div>
              <strong>Imaging support</strong>
              <p>Attach scan links and reference photos to your case.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div className="cta-copy">
          <h2>Ready to submit your orthopedic case?</h2>
          <p>
            Join OrthoCare today and give your doctor the full picture of your
            symptoms, pain level, and mobility concerns.
          </p>
        </div>
        <Link className="primary-button" to={isAuthenticated ? '/cases/new' : '/register'}>
          {isAuthenticated ? 'Submit a case' : 'Create your account'}
        </Link>
      </section>
    </>
  )
}

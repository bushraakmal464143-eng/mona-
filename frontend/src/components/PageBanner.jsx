export default function PageBanner({ image, tag, title, subtitle, children, size = 'large' }) {
  return (
    <section
      className={`page-banner page-banner--${size}`}
      style={{ backgroundImage: `url(${image})` }}
    >
      <div className="page-banner-overlay" aria-hidden="true" />
      <div className="page-banner-content">
        {tag && <span className="section-tag light">{tag}</span>}
        {title && <h1>{title}</h1>}
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
    </section>
  )
}

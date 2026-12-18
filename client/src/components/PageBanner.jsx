// Coloured header used by the browse pages: icon, title, subtitle and optional filters below
export default function PageBanner({ icon: Icon, tone = 'blue', eyebrow, title, subtitle, actions, children }) {
  return (
    <section className="page-banner">
      <div className="page-banner-top">
        {Icon && (
          <span className={`page-banner-icon tone-${tone}`}>
            <Icon size={26} />
          </span>
        )}
        <div className="page-banner-text">
          {eyebrow && <div className="page-banner-eyebrow">{eyebrow}</div>}
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="page-banner-actions">{actions}</div>}
      </div>
      {children && <div className="page-banner-body">{children}</div>}
    </section>
  )
}

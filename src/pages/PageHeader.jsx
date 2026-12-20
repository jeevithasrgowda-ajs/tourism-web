export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <section className="page-header">
      <span className="page-header-orb page-header-orb-one" aria-hidden="true" />
      <span className="page-header-orb page-header-orb-two" aria-hidden="true" />
      <div className="container page-header-inner">
        {eyebrow && <span className="eyebrow eyebrow-light">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

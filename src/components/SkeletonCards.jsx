export default function SkeletonCards({ count = 6, columns = 'grid-3' }) {
  return (
    <div className={`card-grid ${columns}`} aria-label="Loading content" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div className="tourism-card skeleton-card" key={index}>
          <div className="skeleton skeleton-media" />
          <div className="card-body">
            <div className="skeleton skeleton-line" style={{ width: '38%' }} />
            <div className="skeleton skeleton-line skeleton-title" />
            <div className="skeleton skeleton-line" style={{ width: '70%' }} />
            <div className="skeleton skeleton-line" style={{ width: '94%' }} />
            <div className="skeleton skeleton-line" style={{ width: '82%' }} />
            <div className="skeleton skeleton-line" style={{ width: '55%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="loader-ring" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

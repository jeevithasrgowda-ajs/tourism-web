import { Link } from 'react-router-dom';

export default function Logo({ light = false, to = '/', compact = false }) {
  return (
    <Link to={to} className={`brand ${light ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''}`} aria-label="Smart Local Tourism Business Portal home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="42" height="42" role="img">
          <rect width="64" height="64" rx="18" fill="currentColor" />
          <path d="M9 46 25 21l9 13 6-8 15 20Z" fill="#9ad79b" />
          <path d="M22 46 34 27l12 19Z" fill="#f3c26b" />
          <circle cx="46" cy="17" r="6" fill="#fbf3e4" />
        </svg>
      </span>
      <span className="brand-text">
        <strong>Smart Local Tourism</strong>
        <small>Business Portal</small>
      </span>
    </Link>
  );
}

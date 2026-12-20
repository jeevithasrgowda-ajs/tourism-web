import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Logo from './Logo.jsx';

export default function AuthShell({ image, badge, heading, text, points = [], children }) {
  return (
    <div className="auth-page">
      <div className="auth-visual" style={{ backgroundImage: `url(${image})` }}>
        <div className="auth-visual-overlay" aria-hidden="true" />
        <div className="auth-visual-content">
          <Logo light />
          <div className="auth-visual-copy">
            <span className="hero-badge">{badge}</span>
            <h2>{heading}</h2>
            <p>{text}</p>
            {points.length > 0 && (
              <ul className="auth-points">
                {points.map((point) => (
                  <li key={point}>
                    <CheckCircle2 size={18} /> {point}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link to="/" className="auth-back">
            <ArrowLeft size={16} /> Back to the website
          </Link>
        </div>
      </div>
      <div className="auth-panel">
        <div className="auth-mobile-brand">
          <Logo />
        </div>
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}

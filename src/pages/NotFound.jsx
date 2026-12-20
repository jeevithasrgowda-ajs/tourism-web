import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container not-found-inner">
        <span className="not-found-code">404</span>
        <span className="eyebrow">Off the beaten path</span>
        <h1>This trail doesn’t lead anywhere… yet.</h1>
        <p>
          The page you are looking for may have moved or never existed. Let’s get you back to the good stuff —
          places to explore and local businesses to meet.
        </p>
        <div className="empty-actions">
          <Link to="/" className="btn btn-primary btn-lg">
            <Compass size={18} /> Back to home
          </Link>
          <Link to="/places" className="btn btn-outline btn-lg">
            Explore places <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Heart, MapPin, Phone, Sparkles } from 'lucide-react';
import CategoryIcon from './CategoryIcon.jsx';
import { RatingStars } from './StarRating.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatRating, imageFallback } from '../lib/format.js';

export default function BusinessCard({ business }) {
  const { user, isFavourite, toggleFavourite } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = isFavourite('business', business.id);
  const rating = Number(business.average_rating || 0);

  const handleFavourite = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast('Please log in to save businesses to your favourites.', 'info');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    await toggleFavourite('business', business.id);
  };

  return (
    <article className="tourism-card">
      <div className="card-media">
        <Link to={`/businesses/${business.id}`} aria-label={`View details for ${business.name}`}>
          <img src={business.image_url} alt={business.name} loading="lazy" onError={imageFallback} />
        </Link>
        <div className="card-badges">
          <span className="badge badge-category">
            <CategoryIcon category={business.category} size={13} /> {business.category}
          </span>
          {business.featured ? (
            <span className="badge badge-featured">
              <Sparkles size={12} /> Local favourite
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={`fav-btn ${saved ? 'is-saved' : ''}`}
          onClick={handleFavourite}
          aria-label={saved ? `Remove ${business.name} from favourites` : `Save ${business.name} to favourites`}
          aria-pressed={saved}
          title={saved ? 'Remove from favourites' : 'Save to favourites'}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-rating">
          <RatingStars value={rating} size={14} />
          <span>
            {rating > 0 ? `${formatRating(rating)} (${business.review_count})` : 'Be the first to review'}
          </span>
        </div>
        <h3>
          <Link to={`/businesses/${business.id}`}>{business.name}</Link>
        </h3>
        <p className="meta-line">
          <MapPin size={15} /> {business.location}
        </p>
        <p className="card-desc">{business.description}</p>
        <div className="card-facts">
          <span className="fact-chip">
            <Clock size={13} /> {business.opening_hours?.split('·')[0] || 'Call to confirm'}
          </span>
          <span className="fact-chip">
            <Phone size={13} /> {business.phone}
          </span>
        </div>
        <div className="card-footer">
          <span className="card-foot-note">{business.featured ? 'Verified local listing' : 'Community listing'}</span>
          <Link to={`/businesses/${business.id}`} className="text-link">
            View details <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

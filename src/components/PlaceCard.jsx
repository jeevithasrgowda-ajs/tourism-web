import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Heart, MapPin, Sparkles, Ticket } from 'lucide-react';
import CategoryIcon from './CategoryIcon.jsx';
import { RatingStars } from './StarRating.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatRating, imageFallback } from '../lib/format.js';

export default function PlaceCard({ place }) {
  const { user, isFavourite, toggleFavourite } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = isFavourite('place', place.id);
  const rating = Number(place.average_rating || 0);

  const handleFavourite = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      toast('Please log in to save places to your favourites.', 'info');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    await toggleFavourite('place', place.id);
  };

  return (
    <article className="tourism-card">
      <div className="card-media">
        <Link to={`/places/${place.id}`} aria-label={`View details for ${place.name}`}>
          <img src={place.image_url} alt={place.name} loading="lazy" onError={imageFallback} />
        </Link>
        <div className="card-badges">
          <span className="badge badge-category">
            <CategoryIcon category={place.category} size={13} /> {place.category}
          </span>
          {place.featured ? (
            <span className="badge badge-featured">
              <Sparkles size={12} /> Featured
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className={`fav-btn ${saved ? 'is-saved' : ''}`}
          onClick={handleFavourite}
          aria-label={saved ? `Remove ${place.name} from favourites` : `Save ${place.name} to favourites`}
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
            {rating > 0 ? `${formatRating(rating)} (${place.review_count})` : 'Be the first to review'}
          </span>
        </div>
        <h3>
          <Link to={`/places/${place.id}`}>{place.name}</Link>
        </h3>
        <p className="meta-line">
          <MapPin size={15} /> {place.location}
        </p>
        <p className="card-desc">{place.description}</p>
        <div className="card-facts">
          <span className="fact-chip">
            <Ticket size={13} /> {place.entry_fee || 'Check entry fee'}
          </span>
          <span className="fact-chip">
            <Clock size={13} /> {place.opening_hours?.split('·')[0] || 'Timings vary'}
          </span>
        </div>
        <div className="card-footer">
          <span className="card-foot-note">Best time: {place.best_time?.split(';')[0] || 'All year'}</span>
          <Link to={`/places/${place.id}`} className="text-link">
            View details <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

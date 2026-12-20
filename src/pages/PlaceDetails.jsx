import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  ExternalLink,
  Heart,
  Info,
  MapPin,
  Navigation,
  Sparkles,
  Ticket,
} from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon.jsx';
import PlaceCard from '../components/PlaceCard.jsx';
import ReviewSection from '../components/ReviewSection.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PageLoader } from '../components/SkeletonCards.jsx';
import { RatingStars } from '../components/StarRating.jsx';
import { api } from '../lib/api.js';
import { imageFallback } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function PlaceDetails() {
  const { id } = useParams();
  const { user, isFavourite, toggleFavourite } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPlace = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        const result = await api(`/places/${id}`);
        setData(result);
      } catch (err) {
        if (!silent) {
          setError(err.message);
          setData(null);
        } else {
          toast(err.message, 'error');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id, toast]
  );

  useEffect(() => {
    loadPlace();
  }, [loadPlace]);

  if (loading) {
    return (
      <div className="container">
        <PageLoader label="Opening destination details…" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            icon={MapPin}
            title="We couldn't find that destination"
            text={error || 'The place you are looking for may have been removed or the link is incorrect.'}
            action={
              <Link to="/places" className="btn btn-primary">
                Explore all places
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const { place, reviews, summary, myReview, related } = data;
  const saved = isFavourite('place', place.id);
  const average = Number(summary?.average || 0);
  const paragraphs = (place.long_description || place.description || '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

  const handleSave = async () => {
    if (!user) {
      toast('Please log in to save places to your favourites.', 'info');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    await toggleFavourite('place', place.id);
  };

  return (
    <article>
      <section className="detail-hero">
        <div className="container">
          <Link to="/places" className="back-link">
            <ArrowLeft size={16} /> Back to all places
          </Link>
          <div className="detail-hero-grid">
            <div className="detail-image">
              <img src={place.image_url} alt={place.name} onError={imageFallback} />
              <span className="badge badge-category detail-image-badge">
                <CategoryIcon category={place.category} size={14} /> {place.category}
              </span>
            </div>
            <div className="detail-intro">
              <div className="detail-badges">
                {place.featured ? (
                  <span className="badge badge-featured">
                    <Sparkles size={13} /> Featured destination
                  </span>
                ) : null}
                <Link to={`/places?category=${encodeURIComponent(place.category)}`} className="badge badge-soft">
                  More in {place.category}
                </Link>
              </div>
              <h1>{place.name}</h1>
              <p className="detail-location">
                <MapPin size={17} /> {place.location}
              </p>
              <div className="detail-rating">
                <RatingStars value={average} size={18} />
                <strong>{summary.count ? average.toFixed(1) : 'New'}</strong>
                <span>
                  {summary.count} {summary.count === 1 ? 'traveller review' : 'traveller reviews'}
                </span>
              </div>
              <p className="detail-lead">{place.description}</p>
              <div className="detail-actions">
                <a className="btn btn-primary" href={place.map_link} target="_blank" rel="noreferrer noopener">
                  <Navigation size={17} /> Open in Google Maps
                </a>
                <button type="button" className={`btn ${saved ? 'btn-saved' : 'btn-outline'}`} onClick={handleSave}>
                  <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
                  {saved ? 'Saved to favourites' : 'Save to favourites'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section detail-body">
        <div className="container detail-layout">
          <div className="detail-main">
            <div className="content-card">
              <span className="eyebrow">The story</span>
              <h2>About {place.name}</h2>
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              {place.highlights && (
                <div className="highlight-row">
                  <strong>Don’t miss:</strong>
                  <div className="highlight-chips">
                    {place.highlights.split(',').map((item) => (
                      <span className="fact-chip" key={item.trim()}>
                        {item.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <ReviewSection
              targetType="place"
              targetId={place.id}
              targetName={place.name}
              reviews={reviews}
              summary={summary}
              myReview={myReview}
              onChanged={() => loadPlace(true)}
            />
          </div>

          <aside className="detail-side">
            <div className="info-card">
              <h3>
                <Info size={18} /> Visitor information
              </h3>
              <ul className="info-list">
                <li>
                  <span className="info-icon">
                    <Clock size={17} />
                  </span>
                  <div>
                    <small>Opening hours</small>
                    <p>{place.opening_hours}</p>
                  </div>
                </li>
                <li>
                  <span className="info-icon">
                    <Ticket size={17} />
                  </span>
                  <div>
                    <small>Entry fee</small>
                    <p>{place.entry_fee}</p>
                  </div>
                </li>
                <li>
                  <span className="info-icon">
                    <CalendarDays size={17} />
                  </span>
                  <div>
                    <small>Best time to visit</small>
                    <p>{place.best_time}</p>
                  </div>
                </li>
                <li>
                  <span className="info-icon">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <small>Location</small>
                    <p>{place.location}</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="info-card info-card-tinted">
              <h3>
                <Navigation size={18} /> Getting there
              </h3>
              <p>Open the location in Google Maps for driving directions from wherever you are staying.</p>
              <a
                href={place.map_link}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-outline btn-block"
              >
                View on Google Maps <ExternalLink size={15} />
              </a>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-sand related-section">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Keep exploring</span>
                <h2>You may also like</h2>
                <p>More places that pair well with your visit to {place.name}.</p>
              </div>
              <Link to="/places" className="btn btn-outline section-link">
                All destinations
              </Link>
            </div>
            <div className="card-grid grid-3">
              {related.map((item) => (
                <PlaceCard key={item.id} place={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

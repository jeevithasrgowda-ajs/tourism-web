import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Heart,
  Info,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Sparkles,
  Store,
} from 'lucide-react';
import CategoryIcon from '../components/CategoryIcon.jsx';
import BusinessCard from '../components/BusinessCard.jsx';
import ReviewSection from '../components/ReviewSection.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { PageLoader } from '../components/SkeletonCards.jsx';
import { RatingStars } from '../components/StarRating.jsx';
import { api } from '../lib/api.js';
import { imageFallback } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function BusinessDetails() {
  const { id } = useParams();
  const { user, isFavourite, toggleFavourite } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBusiness = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        const result = await api(`/businesses/${id}`);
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
    loadBusiness();
  }, [loadBusiness]);

  if (loading) {
    return (
      <div className="container">
        <PageLoader label="Opening business details…" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            icon={Store}
            title="We couldn't find that business"
            text={error || 'The listing you are looking for may have been removed or the link is incorrect.'}
            action={
              <Link to="/businesses" className="btn btn-primary">
                Browse all businesses
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const { business, reviews, summary, myReview, related } = data;
  const saved = isFavourite('business', business.id);
  const average = Number(summary?.average || 0);
  const phoneHref = `tel:${business.phone.replace(/[^\d+]/g, '')}`;

  const handleSave = async () => {
    if (!user) {
      toast('Please log in to save businesses to your favourites.', 'info');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    await toggleFavourite('business', business.id);
  };

  return (
    <article>
      <section className="detail-hero">
        <div className="container">
          <Link to="/businesses" className="back-link">
            <ArrowLeft size={16} /> Back to all businesses
          </Link>
          <div className="detail-hero-grid">
            <div className="detail-image">
              <img src={business.image_url} alt={business.name} onError={imageFallback} />
              <span className="badge badge-category detail-image-badge">
                <CategoryIcon category={business.category} size={14} /> {business.category}
              </span>
            </div>
            <div className="detail-intro">
              <div className="detail-badges">
                {business.featured ? (
                  <span className="badge badge-featured">
                    <Sparkles size={13} /> Local favourite
                  </span>
                ) : null}
                <Link
                  to={`/businesses?category=${encodeURIComponent(business.category)}`}
                  className="badge badge-soft"
                >
                  More in {business.category}
                </Link>
              </div>
              <h1>{business.name}</h1>
              <p className="detail-location">
                <MapPin size={17} /> {business.location}
              </p>
              <div className="detail-rating">
                <RatingStars value={average} size={18} />
                <strong>{summary.count ? average.toFixed(1) : 'New'}</strong>
                <span>
                  {summary.count} {summary.count === 1 ? 'customer review' : 'customer reviews'}
                </span>
              </div>
              <p className="detail-lead">{business.description}</p>
              <div className="detail-actions">
                <a className="btn btn-primary" href={business.map_link} target="_blank" rel="noreferrer noopener">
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
              <span className="eyebrow">Meet the business</span>
              <h2>About {business.name}</h2>
              <p>{business.description}</p>
              <p>
                This is a local, independently run business in {business.location.split(',')[0]}. If you enjoy your
                visit, leave a review below — it helps neighbours discover them and tells the team what travellers
                love.
              </p>
              <div className="highlight-row">
                <strong>Good to know:</strong>
                <div className="highlight-chips">
                  <span className="fact-chip">Category: {business.category}</span>
                  <span className="fact-chip">Open: {business.opening_hours}</span>
                  <span className="fact-chip">Local and independent</span>
                </div>
              </div>
            </div>

            <ReviewSection
              targetType="business"
              targetId={business.id}
              targetName={business.name}
              reviews={reviews}
              summary={summary}
              myReview={myReview}
              onChanged={() => loadBusiness(true)}
            />
          </div>

          <aside className="detail-side">
            <div className="info-card">
              <h3>
                <Info size={18} /> Business information
              </h3>
              <ul className="info-list">
                <li>
                  <span className="info-icon">
                    <MapPin size={17} />
                  </span>
                  <div>
                    <small>Address</small>
                    <p>{business.address}</p>
                  </div>
                </li>
                <li>
                  <span className="info-icon">
                    <Clock size={17} />
                  </span>
                  <div>
                    <small>Opening hours</small>
                    <p>{business.opening_hours}</p>
                  </div>
                </li>
                <li>
                  <span className="info-icon">
                    <Phone size={17} />
                  </span>
                  <div>
                    <small>Phone</small>
                    <p>
                      <a href={phoneHref}>{business.phone}</a>
                    </p>
                  </div>
                </li>
                {business.email && (
                  <li>
                    <span className="info-icon">
                      <Mail size={17} />
                    </span>
                    <div>
                      <small>Email</small>
                      <p>
                        <a href={`mailto:${business.email}`}>{business.email}</a>
                      </p>
                    </div>
                  </li>
                )}
              </ul>
            </div>

            <div className="info-card info-card-tinted">
              <h3>
                <Navigation size={18} /> Find your way
              </h3>
              <p>Get directions, check the route and see nearby landmarks on Google Maps.</p>
              <a
                href={business.map_link}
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
                <h2>More local favourites</h2>
                <p>Other businesses that travellers enjoy near {business.location.split(',')[0]}.</p>
              </div>
              <Link to="/businesses" className="btn btn-outline section-link">
                All businesses
              </Link>
            </div>
            <div className="card-grid grid-3">
              {related.map((item) => (
                <BusinessCard key={item.id} business={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

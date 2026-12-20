import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Heart,
  LogOut,
  MapPin,
  MessageSquare,
  Phone,
  Store,
  User,
} from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import { PageLoader } from '../components/SkeletonCards.jsx';
import { RatingStars } from '../components/StarRating.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { api } from '../lib/api.js';
import { formatDate, imageFallback, initials } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Dashboard() {
  const { user, logout, favouriteIds } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!data) setLoading(true);
    api('/dashboard')
      .then((result) => {
        if (!active) return;
        setData(result);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [favouriteIds, reloadKey]);

  const handleLogout = async () => {
    try {
      await logout();
      toast('You have been logged out. See you soon!', 'info');
      navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (loading && !data) {
    return (
      <div className="container">
        <PageLoader label="Preparing your dashboard…" />
      </div>
    );
  }

  const profile = data?.user || user;
  const savedPlaces = data?.favourites?.places || [];
  const savedBusinesses = data?.favourites?.businesses || [];
  const reviews = data?.reviews || [];

  return (
    <>
      <PageHeader
        eyebrow="Your travel space"
        title={`Hello, ${profile?.name?.split(' ')[0] || 'traveller'}!`}
        subtitle="Your saved places, favourite local businesses and reviews — all in one place."
      />

      <section className="section section-list">
        <div className="container">
          {error && (
            <div className="notice notice-error" role="alert">
              <span>{error}</span>
              <button type="button" className="text-link" onClick={() => setReloadKey((value) => value + 1)}>
                Try again
              </button>
            </div>
          )}

          <div className="dashboard-grid">
            <aside>
              <div className="profile-card">
                <span className="avatar avatar-xl">{initials(profile?.name)}</span>
                <h2>{profile?.name}</h2>
                <p className="profile-email">{profile?.email}</p>
                <dl className="profile-meta">
                  <div>
                    <dt>
                      <Phone size={14} /> Phone
                    </dt>
                    <dd>{profile?.phone || 'Not added'}</dd>
                  </div>
                  <div>
                    <dt>
                      <CalendarDays size={14} /> Member since
                    </dt>
                    <dd>{formatDate(profile?.created_at)}</dd>
                  </div>
                </dl>
                <Link to="/favourites" className="btn btn-primary btn-block">
                  <Heart size={17} /> Open favourites
                </Link>
                <Link to="/places" className="btn btn-outline btn-block">
                  Find new places <ArrowRight size={16} />
                </Link>
                <button type="button" className="btn btn-ghost btn-block" onClick={handleLogout}>
                  <LogOut size={17} /> Log out
                </button>
              </div>
            </aside>

            <div className="dashboard-main">
              <div className="dashboard-stats">
                <div className="dash-stat">
                  <span className="stat-icon stat-icon-teal">
                    <MapPin size={20} />
                  </span>
                  <div>
                    <strong>{savedPlaces.length}</strong>
                    <span>Saved places</span>
                  </div>
                </div>
                <div className="dash-stat">
                  <span className="stat-icon stat-icon-amber">
                    <Store size={20} />
                  </span>
                  <div>
                    <strong>{savedBusinesses.length}</strong>
                    <span>Saved businesses</span>
                  </div>
                </div>
                <div className="dash-stat">
                  <span className="stat-icon stat-icon-green">
                    <MessageSquare size={20} />
                  </span>
                  <div>
                    <strong>{reviews.length}</strong>
                    <span>Reviews written</span>
                  </div>
                </div>
              </div>

              <div className="dash-card">
                <div className="dash-card-head">
                  <div>
                    <h2>Saved places</h2>
                    <p>Destinations you have added to your wishlist.</p>
                  </div>
                  <Link to="/favourites" className="text-link">
                    View all <ArrowRight size={15} />
                  </Link>
                </div>
                {savedPlaces.length === 0 ? (
                  <div className="inline-empty">
                    <p>No saved places yet.</p>
                    <Link to="/places" className="text-link">
                      Explore tourist places <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : (
                  <div className="saved-list">
                    {savedPlaces.slice(0, 4).map((place) => (
                      <Link to={`/places/${place.id}`} className="saved-row" key={place.id}>
                        <img src={place.image_url} alt="" onError={imageFallback} />
                        <div>
                          <strong>{place.name}</strong>
                          <span>
                            <MapPin size={13} /> {place.location}
                          </span>
                        </div>
                        <ChevronRight size={17} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="dash-card">
                <div className="dash-card-head">
                  <div>
                    <h2>Saved businesses</h2>
                    <p>Local spots you want to visit or recommend.</p>
                  </div>
                  <Link to="/favourites" className="text-link">
                    View all <ArrowRight size={15} />
                  </Link>
                </div>
                {savedBusinesses.length === 0 ? (
                  <div className="inline-empty">
                    <p>No saved businesses yet.</p>
                    <Link to="/businesses" className="text-link">
                      Discover local businesses <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : (
                  <div className="saved-list">
                    {savedBusinesses.slice(0, 4).map((business) => (
                      <Link to={`/businesses/${business.id}`} className="saved-row" key={business.id}>
                        <img src={business.image_url} alt="" onError={imageFallback} />
                        <div>
                          <strong>{business.name}</strong>
                          <span>
                            <MapPin size={13} /> {business.location}
                          </span>
                        </div>
                        <ChevronRight size={17} />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="dash-card">
                <div className="dash-card-head">
                  <div>
                    <h2>My reviews</h2>
                    <p>Ratings and stories you have shared with other travellers.</p>
                  </div>
                </div>
                {reviews.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
                    title="You haven't written a review yet"
                    text="Visited a place or tried a local business recently? Tell the community what you think."
                    action={
                      <Link to="/places" className="btn btn-primary btn-sm">
                        Find a place to review
                      </Link>
                    }
                  />
                ) : (
                  <div className="my-reviews">
                    {reviews.map((review) => (
                      <article className="my-review-row" key={review.id}>
                        <div className="my-review-head">
                          <div>
                            <Link
                              to={`/${review.target_type === 'place' ? 'places' : 'businesses'}/${review.target_id}`}
                              className="my-review-target"
                            >
                              {review.target_name}
                            </Link>
                            <span className="type-badge">{review.target_type === 'place' ? 'Tourist place' : 'Local business'}</span>
                          </div>
                          <span className="review-date">{formatDate(review.updated_at || review.created_at)}</span>
                        </div>
                        <RatingStars value={review.rating} size={14} />
                        <p>{review.comment}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

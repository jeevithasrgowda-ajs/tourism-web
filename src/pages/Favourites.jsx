import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Store } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import PlaceCard from '../components/PlaceCard.jsx';
import BusinessCard from '../components/BusinessCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SkeletonCards, { PageLoader } from '../components/SkeletonCards.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Favourites() {
  const { favouriteIds } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    if (!data) setLoading(true);
    api('/favourites')
      .then((result) => {
        if (!active) return;
        setData({ places: result.places || [], businesses: result.businesses || [] });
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

  const places = data?.places || [];
  const businesses = data?.businesses || [];
  const total = places.length + businesses.length;

  return (
    <>
      <PageHeader
        eyebrow="Your wishlist"
        title="Your Favourites"
        subtitle="All the places you want to explore and the local businesses you plan to visit, saved in one tidy list."
      />

      <section className="section section-list">
        <div className="container">
          {loading && !data ? (
            <PageLoader label="Gathering your favourites…" />
          ) : error && !data ? (
            <div className="notice notice-error" role="alert">
              <span>{error}</span>
              <button type="button" className="text-link" onClick={() => setReloadKey((value) => value + 1)}>
                Try again
              </button>
            </div>
          ) : total === 0 ? (
            <EmptyState
              icon={Heart}
              title="Your wishlist is waiting for its first adventure"
              text="Tap the heart on any tourist place or local business to save it here. It is a simple way to plan your trip as you browse."
              action={
                <div className="empty-actions">
                  <Link to="/places" className="btn btn-primary">
                    <MapPin size={16} /> Explore tourist places
                  </Link>
                  <Link to="/businesses" className="btn btn-outline">
                    <Store size={16} /> Discover local businesses
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="favourites-content">
              <div className="results-bar">
                <p>
                  <Heart size={16} /> You have saved <strong>{total}</strong> {total === 1 ? 'favourite' : 'favourites'}
                </p>
              </div>

              {places.length > 0 && (
                <div className="search-group">
                  <div className="section-head section-head-sm">
                    <div>
                      <span className="eyebrow">
                        <MapPin size={14} /> Tourist places
                      </span>
                      <h2>
                        Saved places <span className="count-badge">{places.length}</span>
                      </h2>
                    </div>
                  </div>
                  {loading && data ? (
                    <SkeletonCards count={Math.min(places.length, 3)} />
                  ) : (
                    <div className="card-grid grid-3">
                      {places.map((place) => (
                        <PlaceCard key={place.id} place={place} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {businesses.length > 0 && (
                <div className="search-group">
                  <div className="section-head section-head-sm">
                    <div>
                      <span className="eyebrow">
                        <Store size={14} /> Local businesses
                      </span>
                      <h2>
                        Saved businesses <span className="count-badge">{businesses.length}</span>
                      </h2>
                    </div>
                  </div>
                  <div className="card-grid grid-3">
                    {businesses.map((business) => (
                      <BusinessCard key={business.id} business={business} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

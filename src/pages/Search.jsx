import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, MapPin, Search as SearchIcon, Store } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import PlaceCard from '../components/PlaceCard.jsx';
import BusinessCard from '../components/BusinessCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SkeletonCards from '../components/SkeletonCards.jsx';
import { api } from '../lib/api.js';

const suggestions = ['Mysuru', 'Coorg', 'Waterfalls', 'Cafe', 'Homestay', 'Handicraft'];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') || '').trim();
  const [input, setInput] = useState(q);
  const [results, setResults] = useState({ places: [], businesses: [], total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setInput(q);
  }, [q]);

  useEffect(() => {
    if (!q) {
      setResults({ places: [], businesses: [], total: 0 });
      setError('');
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    setError('');
    api(`/search?q=${encodeURIComponent(q)}`)
      .then((data) => {
        if (active) setResults({ places: data.places || [], businesses: data.businesses || [], total: data.total || 0 });
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setResults({ places: [], businesses: [], total: 0 });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = input.trim();
    setParams(trimmed ? { q: trimmed } : {}, { replace: true });
  };

  const { places, businesses } = results;

  return (
    <>
      <PageHeader
        eyebrow="Search the portal"
        title={q ? <>Results for “{q}”</> : 'Find your next local favourite'}
        subtitle={
          q
            ? 'Tourist places and local businesses that match your search, sorted by traveller ratings.'
            : 'Search by name, category or location — try “Mysuru”, “waterfall”, “cafe” or “homestay”.'
        }
      >
        <form className="page-search" onSubmit={handleSubmit} role="search">
          <SearchIcon size={20} aria-hidden="true" />
          <label htmlFor="global-search" className="sr-only">
            Search tourist places and local businesses
          </label>
          <input
            id="global-search"
            type="search"
            placeholder="Search places, businesses, categories or a location…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit" className="btn btn-accent">
            Search
          </button>
        </form>
      </PageHeader>

      <section className="section section-list">
        <div className="container">
          {!q ? (
            <EmptyState
              icon={SearchIcon}
              title="What are you in the mood for?"
              text="Type a place, a business or a location in the search bar above. Here are a few ideas to get you started."
              action={
                <div className="suggestion-chips">
                  {suggestions.map((item) => (
                    <Link key={item} to={`/search?q=${encodeURIComponent(item)}`} className="filter-chip">
                      {item}
                    </Link>
                  ))}
                </div>
              }
            />
          ) : loading ? (
            <SkeletonCards count={3} />
          ) : error ? (
            <div className="notice notice-error" role="alert">
              {error}
            </div>
          ) : results.total === 0 ? (
            <EmptyState
              icon={SearchIcon}
              title={`No matches for “${q}”`}
              text="Check the spelling, try a broader word like “Mysuru” or “Coorg”, or browse all destinations and businesses."
              action={
                <div className="empty-actions">
                  <Link to="/places" className="btn btn-primary">
                    Explore places
                  </Link>
                  <Link to="/businesses" className="btn btn-outline">
                    Browse businesses
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="search-results">
              <div className="results-bar">
                <p>
                  <SearchIcon size={16} /> Found <strong>{results.total}</strong>{' '}
                  {results.total === 1 ? 'result' : 'results'} for “<strong>{q}</strong>”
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
                        {places.length} {places.length === 1 ? 'destination' : 'destinations'} found
                      </h2>
                    </div>
                    <Link to={`/places?search=${encodeURIComponent(q)}`} className="text-link">
                      Open in places <ArrowRight size={15} />
                    </Link>
                  </div>
                  <div className="card-grid grid-3">
                    {places.map((place) => (
                      <PlaceCard key={place.id} place={place} />
                    ))}
                  </div>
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
                        {businesses.length} {businesses.length === 1 ? 'business' : 'businesses'} found
                      </h2>
                    </div>
                    <Link to={`/businesses?search=${encodeURIComponent(q)}`} className="text-link">
                      Open in businesses <ArrowRight size={15} />
                    </Link>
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

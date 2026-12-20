import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import PlaceCard from '../components/PlaceCard.jsx';
import SkeletonCards from '../components/SkeletonCards.jsx';
import EmptyState from '../components/EmptyState.jsx';
import CategoryIcon from '../components/CategoryIcon.jsx';
import { api } from '../lib/api.js';
import { PLACE_CATEGORIES } from '../lib/constants.js';

const sortOptions = [
  { value: 'featured', label: 'Featured first' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'reviews', label: 'Most reviewed' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'newest', label: 'Recently added' },
];

export default function Places() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || 'featured';

  const [input, setInput] = useState(search);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setInput(search);
  }, [search]);

  const updateParams = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value || value === 'All' || (key === 'sort' && value === 'featured')) next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: true });
  };

  useEffect(() => {
    const trimmed = input.trim();
    if (trimmed === search) return undefined;
    const timer = window.setTimeout(() => updateParams({ search: trimmed }), 400);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const query = new URLSearchParams();
    if (search) query.set('search', search);
    if (category !== 'All') query.set('category', category);
    if (sort) query.set('sort', sort);
    api(`/places?${query.toString()}`)
      .then((data) => {
        if (active) setPlaces(data.places || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setPlaces([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, sort]);

  const handleSubmit = (event) => {
    event.preventDefault();
    updateParams({ search: input.trim() });
  };

  const clearFilters = () => {
    setInput('');
    setParams({}, { replace: true });
  };

  const hasFilters = Boolean(search) || category !== 'All' || sort !== 'featured';

  return (
    <>
      <PageHeader
        eyebrow="Discover Karnataka"
        title="Explore Tourist Places"
        subtitle="Royal palaces, hilltop temples, waterfall trails and quiet gardens — find your next stop and plan with real visitor details."
      >
        <form className="page-search" onSubmit={handleSubmit} role="search">
          <Search size={20} aria-hidden="true" />
          <label htmlFor="places-search" className="sr-only">
            Search tourist places by name or location
          </label>
          <input
            id="places-search"
            type="search"
            placeholder="Search by place name or location, e.g. Coorg or Mysuru…"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          {input && (
            <button
              type="button"
              className="page-search-clear"
              onClick={() => {
                setInput('');
                updateParams({ search: '' });
              }}
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          )}
          <button type="submit" className="btn btn-accent">
            Search
          </button>
        </form>
      </PageHeader>

      <section className="section section-list">
        <div className="container">
          <div className="filter-panel">
            <div className="filter-row">
              <div className="category-scroll" role="group" aria-label="Filter places by category">
                <button
                  type="button"
                  className={`filter-chip ${category === 'All' ? 'is-active' : ''}`}
                  onClick={() => updateParams({ category: 'All' })}
                >
                  All places
                </button>
                {PLACE_CATEGORIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`filter-chip ${category === item ? 'is-active' : ''}`}
                    onClick={() => updateParams({ category: item })}
                  >
                    <CategoryIcon category={item} size={14} /> {item}
                  </button>
                ))}
              </div>
              <div className="sort-control">
                <SlidersHorizontal size={16} aria-hidden="true" />
                <label htmlFor="places-sort" className="sr-only">
                  Sort tourist places
                </label>
                <select id="places-sort" value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
                  {sortOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="results-bar">
            <p>
              <MapPin size={16} />{' '}
              {loading ? (
                'Finding places…'
              ) : (
                <>
                  Showing <strong>{places.length}</strong> {places.length === 1 ? 'place' : 'places'}
                  {category !== 'All' && (
                    <>
                      {' '}in <strong>{category}</strong>
                    </>
                  )}
                  {search && (
                    <>
                      {' '}for “<strong>{search}</strong>”
                    </>
                  )}
                </>
              )}
            </p>
            {hasFilters && (
              <button type="button" className="text-link" onClick={clearFilters}>
                <X size={15} /> Clear all filters
              </button>
            )}
          </div>

          {loading ? (
            <SkeletonCards count={6} />
          ) : error ? (
            <div className="notice notice-error" role="alert">
              {error}
            </div>
          ) : places.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No places match your search"
              text="Try a different spelling, a nearby town like Mysuru or Madikeri, or clear the filters to see every destination."
              action={
                <button type="button" className="btn btn-primary" onClick={clearFilters}>
                  Show all places
                </button>
              }
            />
          ) : (
            <div className="card-grid grid-3">
              {places.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

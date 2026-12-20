import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  Leaf,
  MapPin,
  MessageSquare,
  Quote,
  Search,
  Sparkles,
  Star,
  Store,
  Users,
} from 'lucide-react';
import PlaceCard from '../components/PlaceCard.jsx';
import BusinessCard from '../components/BusinessCard.jsx';
import SkeletonCards from '../components/SkeletonCards.jsx';
import { RatingStars } from '../components/StarRating.jsx';
import { api } from '../lib/api.js';
import { formatRating, imageFallback, initials } from '../lib/format.js';

const heroChips = [
  { label: 'Heritage & palaces', to: '/places?category=Historical%20Places' },
  { label: 'Waterfalls', to: '/places?category=Waterfalls' },
  { label: 'Cafes & eateries', to: '/businesses?category=Restaurants%20%26%20Cafes' },
  { label: 'Homestays', to: '/businesses?category=Hotels%20%26%20Homestays' },
];

const benefits = [
  {
    Icon: HeartHandshake,
    title: 'Income stays local',
    text: 'More of every rupee you spend reaches families, farmers and artisans in the region.',
  },
  {
    Icon: Sparkles,
    title: 'Real, rooted experiences',
    text: 'Taste recipes, see crafts and hear stories that no chain hotel can offer.',
  },
  {
    Icon: Users,
    title: 'Jobs for neighbours',
    text: 'Small businesses hire locally and keep traditional skills alive for the next generation.',
  },
  {
    Icon: Leaf,
    title: 'A lighter footprint',
    text: 'Shorter supply chains and neighbourhood walks mean less waste and more connection.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [places, setPlaces] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [placeData, businessData, testimonialData] = await Promise.all([
        api('/places?sort=featured'),
        api('/businesses?sort=rating'),
        api('/testimonials?limit=6'),
      ]);
      setPlaces(placeData.places || []);
      setBusinesses(businessData.businesses || []);
      setTestimonials(testimonialData.testimonials || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const featuredPlaces = useMemo(() => places.filter((place) => place.featured).slice(0, 4), [places]);

  const popularAttractions = useMemo(() => {
    const featuredIds = new Set(featuredPlaces.map((place) => place.id));
    return [...places]
      .filter((place) => !featuredIds.has(place.id))
      .sort(
        (a, b) =>
          Number(b.average_rating) - Number(a.average_rating) || b.review_count - a.review_count
      )
      .slice(0, 3);
  }, [places, featuredPlaces]);

  const popularBusinesses = useMemo(() => {
    const picks = ['Hotels & Homestays', 'Restaurants & Cafes', 'Travel & Tours'];
    return picks.map((category) => businesses.find((item) => item.category === category)).filter(Boolean);
  }, [businesses]);

  const recommendedBusinesses = useMemo(() => {
    const pickedIds = new Set(popularBusinesses.map((item) => item.id));
    return businesses
      .filter(
        (item) =>
          ['Restaurants & Cafes', 'Hotels & Homestays'].includes(item.category) && !pickedIds.has(item.id)
      )
      .slice(0, 4);
  }, [businesses, popularBusinesses]);

  const stats = useMemo(() => {
    const reviewCount =
      places.reduce((sum, place) => sum + Number(place.review_count || 0), 0) +
      businesses.reduce((sum, business) => sum + Number(business.review_count || 0), 0);
    const weighted =
      places.reduce((sum, place) => sum + Number(place.average_rating || 0) * Number(place.review_count || 0), 0) +
      businesses.reduce(
        (sum, business) => sum + Number(business.average_rating || 0) * Number(business.review_count || 0),
        0
      );
    return {
      places: places.length,
      businesses: businesses.length,
      reviews: reviewCount,
      average: reviewCount ? (weighted / reviewCount).toFixed(1) : '0.0',
    };
  }, [places, businesses]);

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const showNotice = error && (
    <div className="notice notice-error" role="alert">
      <span>{error}</span>
      <button type="button" className="text-link" onClick={loadHome}>
        Try again
      </button>
    </div>
  );

  return (
    <>
      <section className="hero">
        <img className="hero-bg" src="/images/hero.webp" alt="" fetchPriority="high" />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-content">
            <span className="hero-badge">
              <Sparkles size={14} /> Your local guide to Mysuru &amp; Kodagu
            </span>
            <h1>
              Explore Local Places,
              <br />
              <em>Discover Local Businesses</em>
            </h1>
            <p className="hero-text">
              From royal palaces and misty coffee hills to family-run tiffin rooms and artisan studios — find the
              real flavour of Karnataka, and support the people who make it special.
            </p>

            <form className="hero-search" onSubmit={handleSearch} role="search">
              <label htmlFor="hero-search-input" className="sr-only">
                Search tourist places and local businesses
              </label>
              <Search size={21} aria-hidden="true" />
              <input
                id="hero-search-input"
                type="search"
                placeholder="Search places, cafes, homestays or a location…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="submit" className="btn btn-accent">
                Search <ArrowRight size={17} />
              </button>
            </form>

            <div className="hero-chips">
              <span>Popular:</span>
              {heroChips.map((chip) => (
                <Link key={chip.to} to={chip.to}>
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container hero-stats-wrap">
        <div className="hero-stats">
          <div className="stat-item">
            <span className="stat-icon stat-icon-teal">
              <MapPin size={21} />
            </span>
            <div>
              <strong>{loading ? '…' : stats.places}</strong>
              <span>Curated destinations</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon stat-icon-amber">
              <Store size={21} />
            </span>
            <div>
              <strong>{loading ? '…' : stats.businesses}</strong>
              <span>Local businesses</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon stat-icon-green">
              <MessageSquare size={21} />
            </span>
            <div>
              <strong>{loading ? '…' : stats.reviews}</strong>
              <span>Traveller reviews</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon stat-icon-gold">
              <Star size={21} />
            </span>
            <div>
              <strong>{loading ? '…' : stats.average}</strong>
              <span>Average rating</span>
            </div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Handpicked for you</span>
              <h2>Featured tourist destinations</h2>
              <p>Story-rich places that show you the best of Mysuru and Kodagu, whether you have a day or a week.</p>
            </div>
            <Link to="/places" className="btn btn-outline section-link">
              View all places <ArrowRight size={16} />
            </Link>
          </div>
          {showNotice}
          {loading ? (
            <SkeletonCards count={4} columns="grid-4" />
          ) : (
            <div className="card-grid grid-4">
              {featuredPlaces.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Loved by travellers</span>
              <h2>Popular local businesses</h2>
              <p>Family-run places with big hearts, great ratings and stories worth bringing home.</p>
            </div>
            <Link to="/businesses" className="btn btn-outline section-link">
              Explore all businesses <ArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <SkeletonCards count={3} columns="grid-3" />
          ) : (
            <div className="card-grid grid-3">
              {popularBusinesses.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Eat well, sleep well</span>
              <h2>Recommended restaurants &amp; hotels</h2>
              <p>From crisp dosas to coffee-estate stays — local favourites that make a trip memorable.</p>
            </div>
            <Link to="/businesses?category=Restaurants%20%26%20Cafes" className="btn btn-outline section-link">
              More places to eat <ArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <SkeletonCards count={3} columns="grid-3" />
          ) : (
            <div className="card-grid grid-3">
              {recommendedBusinesses.map((business) => (
                <BusinessCard key={business.id} business={business} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-sand">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">More to discover</span>
              <h2>Popular attractions &amp; activities</h2>
              <p>Wildlife, rail history and river adventures — the experiences travellers rate the highest.</p>
            </div>
            <Link to="/places" className="text-link">
              See every destination <ArrowRight size={16} />
            </Link>
          </div>
          {loading ? (
            <SkeletonCards count={3} columns="grid-3" />
          ) : (
            <div className="card-grid grid-3">
              {popularAttractions.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section local-section">
        <div className="container local-grid">
          <div className="local-visual">
            <img className="local-img-main" src="/images/market.webp" alt="Colourful stalls inside Devaraja Market, Mysuru" loading="lazy" onError={imageFallback} />
            <img className="local-img-small" src="/images/homestay.webp" alt="A plantation homestay in Coorg" loading="lazy" onError={imageFallback} />
            <div className="local-quote-card">
              <span className="local-quote-icon">
                <HeartHandshake size={22} />
              </span>
              <div>
                <strong>Travel with heart</strong>
                <p>Small choices add up for local families.</p>
              </div>
            </div>
          </div>

          <div className="local-copy">
            <span className="eyebrow">Why support local</span>
            <h2>Your trip can lift an entire community.</h2>
            <p className="local-lead">
              When you eat at a neighbourhood tiffin room, buy crafts from the maker or stay in a family homestay,
              your money goes straight to the people who keep these traditions alive.
            </p>
            <div className="benefit-grid">
              {benefits.map(({ Icon, title, text: body }) => (
                <div className="benefit-item" key={title}>
                  <span className="benefit-icon">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="local-actions">
              <Link to="/businesses" className="btn btn-primary">
                Meet local businesses <ArrowRight size={16} />
              </Link>
              <Link to="/about" className="text-link">
                Read our story <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft testimonials-section">
        <div className="container">
          <div className="section-head section-head-center">
            <div>
              <span className="eyebrow">Real voices</span>
              <h2>What travellers are saying</h2>
              <p>Honest notes from people who explored with us — and the local spots they fell for.</p>
            </div>
          </div>
          {loading ? (
            <SkeletonCards count={3} columns="grid-3" />
          ) : (
            <div className="card-grid grid-3">
              {testimonials.slice(0, 3).map((item) => (
                <article className="testimonial-card" key={item.id}>
                  <div className="testimonial-top">
                    <RatingStars value={item.rating} size={16} />
                    <Quote size={30} className="testimonial-quote-icon" aria-hidden="true" />
                  </div>
                  <p className="testimonial-text">“{item.comment}”</p>
                  <div className="testimonial-footer">
                    <span className="avatar">{initials(item.user_name)}</span>
                    <div>
                      <strong>{item.user_name}</strong>
                      <Link
                        to={`/${item.target_type === 'place' ? 'places' : 'businesses'}/${item.target_id}`}
                        className="testimonial-target"
                      >
                        Reviewed {item.target_name}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section cta-section">
        <div className="container">
          <div className="cta-band">
            <span className="cta-orb" aria-hidden="true" />
            <div className="cta-copy">
              <span className="eyebrow eyebrow-light">Be part of the story</span>
              <h2>Know a place or a local business we should feature?</h2>
              <p>Tell us about it. We love adding hidden gems that deserve more visitors.</p>
            </div>
            <div className="cta-actions">
              <Link to="/contact" className="btn btn-accent">
                Get in touch <ArrowRight size={16} />
              </Link>
              <Link to="/help" className="btn btn-outline-light">
                Read the FAQ
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

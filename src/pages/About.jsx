import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import { imageFallback } from '../lib/format.js';

const pillars = [
  {
    Icon: Compass,
    title: 'Discover with confidence',
    text: 'Every destination comes with practical details — opening hours, entry fees, the best season and a Google Maps link — so you can plan without guesswork.',
  },
  {
    Icon: HeartHandshake,
    title: 'Put local first',
    text: 'We shine a light on family-run eateries, artisan studios, homestays and small services that deserve a place on every traveller’s map.',
  },
  {
    Icon: MessageSquare,
    title: 'Share real experiences',
    text: 'Ratings and reviews come from registered travellers. Their honest stories help others choose well and help hosts keep improving.',
  },
];

const steps = [
  {
    number: '01',
    title: 'Search and explore',
    text: 'Use the search bar, categories and filters to find places and businesses by name, location or type.',
  },
  {
    number: '02',
    title: 'Save and plan',
    text: 'Create a free account, tap the heart on anything you like and come back to your wishlist whenever you need it.',
  },
  {
    number: '03',
    title: 'Visit and share',
    text: 'Enjoy the real thing, then rate and review it. Your feedback becomes a helpful tip for the next traveller.',
  },
];

export default function About() {
  return (
    <>
      <PageHeader
        eyebrow="About the portal"
        title="Built to connect travellers with local life."
        subtitle="Smart Local Tourism Business Portal is a college mini project with a simple idea at its heart: the best way to see a place is through the people who live there."
      />

      <section className="section">
        <div className="container about-story">
          <div className="about-visual">
            <img src="/images/market.webp" alt="A busy local market in Mysuru" loading="lazy" onError={imageFallback} />
            <div className="about-visual-card">
              <span className="stat-icon stat-icon-gold">
                <MapPin size={20} />
              </span>
              <div>
                <strong>Rooted in Karnataka</strong>
                <span>Focused on Mysuru and Kodagu (Coorg)</span>
              </div>
            </div>
          </div>
          <div className="about-copy">
            <span className="eyebrow">Our story</span>
            <h2>A love letter to the places locals call home.</h2>
            <p>
              Most travel guides send visitors to the same big names. Meanwhile, the tiny tiffin room that has served
              the same dosa for eighty years, the weaver’s workshop on a quiet lane and the family homestay on a
              coffee estate wait quietly for someone to notice them.
            </p>
            <p>
              This portal brings those two worlds together. Travellers get rich, reliable information in one place.
              Local businesses get a fair chance to be seen — without paying for advertising. And the whole
              community benefits when visitor spending stays close to home.
            </p>
            <div className="about-points">
              <span>
                <ShieldCheck size={18} /> Curated, practical listings
              </span>
              <span>
                <Users size={18} /> Reviews from real travellers
              </span>
              <span>
                <Sparkles size={18} /> Free for everyone to use
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head section-head-center">
            <div>
              <span className="eyebrow">What we do</span>
              <h2>Three simple promises</h2>
              <p>Everything on this portal is designed around discovery, local benefit and honest feedback.</p>
            </div>
          </div>
          <div className="pillar-grid">
            {pillars.map(({ Icon, title, text }) => (
              <article className="pillar-card" key={title}>
                <span className="pillar-icon">
                  <Icon size={24} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">How it works</span>
              <h2>Plan a better trip in three steps</h2>
              <p>No long forms, no hidden charges. Just useful information and a wishlist that travels with you.</p>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="impact-band">
            <div>
              <strong>2 districts</strong>
              <span>Mysuru &amp; Kodagu focus</span>
            </div>
            <div>
              <strong>6 categories</strong>
              <span>Of local businesses</span>
            </div>
            <div>
              <strong>100% local</strong>
              <span>Independent listings</span>
            </div>
            <div>
              <strong>₹0</strong>
              <span>Free for travellers</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section cta-section">
        <div className="container">
          <div className="cta-band">
            <span className="cta-orb" aria-hidden="true" />
            <div className="cta-copy">
              <span className="eyebrow eyebrow-light">Ready when you are</span>
              <h2>Start with one place. You will find many more.</h2>
              <p>Browse the destinations, meet the businesses, and save your own shortlist.</p>
            </div>
            <div className="cta-actions">
              <Link to="/places" className="btn btn-accent">
                Explore places <ArrowRight size={16} />
              </Link>
              <Link to="/businesses" className="btn btn-outline-light">
                Meet local businesses
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <p className="image-credits-note">
          <Star size={13} /> Photo credits: AI-generated images, Wikimedia Commons, Unsplash and Pexels contributors.
          <a href="/images/CREDITS.txt" target="_blank" rel="noreferrer">
            View image credits
          </a>
        </p>
      </div>
    </>
  );
}

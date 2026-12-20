import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Mail, Search } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';

const faqs = [
  {
    question: 'Do I need an account to browse the portal?',
    answer:
      'No. Anyone can browse tourist places, local businesses, ratings and reviews. An account is only needed to save favourites, write reviews and keep a personal dashboard.',
  },
  {
    question: 'How do I save a place or a business to my favourites?',
    answer:
      'Log in, then tap the heart icon on any place or business card, or use the “Save to favourites” button on its details page. Everything you save appears under Favourites and on your dashboard.',
  },
  {
    question: 'Can I change a review after I publish it?',
    answer:
      'Yes. Open the same place or business again. Your earlier rating and comment will be loaded in the review form. Change what you like and press “Update my review” — you can have one review per place or business.',
  },
  {
    question: 'Are ticket prices and opening hours always accurate?',
    answer:
      'We check listings carefully, but timings and fees can change on holidays or during special events. Treat the information as a helpful guide and confirm with the venue or a quick call before you travel.',
  },
  {
    question: 'How can I list my local business on the portal?',
    answer:
      'Send us a message through the Contact page with the subject “List my business”. Include your business name, category, address, phone number and a short description. Our team will review it and add the listing from the admin dashboard.',
  },
  {
    question: 'How are ratings calculated?',
    answer:
      'Every registered traveller can give a rating from 1 to 5 stars. The average shown on cards and detail pages is the mean of all reviews for that destination or business, rounded to one decimal place.',
  },
  {
    question: 'Is my personal information safe?',
    answer:
      'Passwords are stored as one-way hashes, never as plain text. Login sessions use secure, HTTP-only cookies and you can log out at any time. We do not show your email or phone number publicly.',
  },
  {
    question: 'Does the website work on a phone?',
    answer:
      'Yes. The navigation, search, filters, cards and dashboard are all designed to work on phones, tablets and desktops. Rotate your phone or resize the window and the layout adapts.',
  },
  {
    question: 'Can I use the portal as an administrator?',
    answer:
      'Administrators have a separate login at /admin/login. From there they can add, edit and delete destinations and businesses, view registered users, manage reviews and read contact messages.',
  },
];

export default function Help() {
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return faqs;
    return faqs.filter(
      (item) =>
        item.question.toLowerCase().includes(needle) || item.answer.toLowerCase().includes(needle)
    );
  }, [query]);

  return (
    <>
      <PageHeader
        eyebrow="Help centre"
        title="Questions? We have answers."
        subtitle="Everything you need to know about exploring, saving favourites, writing reviews and listing a local business."
      >
        <div className="page-search page-search-static">
          <Search size={20} aria-hidden="true" />
          <label htmlFor="faq-search" className="sr-only">
            Search frequently asked questions
          </label>
          <input
            id="faq-search"
            type="search"
            placeholder="Search help topics, e.g. review, favourites, listing…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpenIndex(0);
            }}
          />
        </div>
      </PageHeader>

      <section className="section section-list">
        <div className="container help-layout">
          <div className="faq-list">
            {filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No help topics match your search"
                text="Try a simpler word like “review” or “account”, or contact our team directly — we are happy to help."
              />
            ) : (
              filtered.map((item, index) => {
                const isOpen = openIndex === index;
                return (
                  <article className={`faq-item ${isOpen ? 'is-open' : ''}`} key={item.question}>
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setOpenIndex(isOpen ? -1 : index)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.question}</span>
                      <ChevronDown size={19} className="faq-chevron" />
                    </button>
                    {isOpen && <div className="faq-answer">{item.answer}</div>}
                  </article>
                );
              })
            )}
          </div>

          <aside className="help-side">
            <div className="info-card info-card-tinted">
              <span className="pillar-icon">
                <Mail size={22} />
              </span>
              <h3>Still need a hand?</h3>
              <p>
                Our team is based in Karnataka and replies within two working days. Send us your question and we
                will point you in the right direction.
              </p>
              <Link to="/contact" className="btn btn-primary btn-block">
                Contact support <ArrowRight size={16} />
              </Link>
            </div>
            <div className="info-card">
              <h3>Popular guides</h3>
              <div className="help-links">
                <Link to="/places">
                  Explore tourist places <ArrowRight size={15} />
                </Link>
                <Link to="/businesses">
                  Local business directory <ArrowRight size={15} />
                </Link>
                <Link to="/favourites">
                  How favourites work <ArrowRight size={15} />
                </Link>
                <Link to="/about">
                  About the portal <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

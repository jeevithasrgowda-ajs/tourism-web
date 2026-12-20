import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Users,
} from 'lucide-react';
import Logo from '../components/Logo.jsx';
import AdminFormModal from '../components/AdminFormModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import { PageLoader } from '../components/SkeletonCards.jsx';
import { RatingStars } from '../components/StarRating.jsx';
import { api } from '../lib/api.js';
import { formatDate, formatRating, imageFallback, initials } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const TABS = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'places', label: 'Destinations', Icon: MapPin },
  { id: 'businesses', label: 'Businesses', Icon: Store },
  { id: 'users', label: 'Users', Icon: Users },
  { id: 'reviews', label: 'Reviews', Icon: Star },
  { id: 'messages', label: 'Messages', Icon: Mail },
];

const DELETE_CONFIG = {
  place: { label: 'destination', path: (item) => `/admin/places/${item.id}` },
  business: { label: 'business listing', path: (item) => `/admin/businesses/${item.id}` },
  review: { label: 'review', path: (item) => `/admin/reviews/${item.id}` },
  message: { label: 'message', path: (item) => `/admin/messages/${item.id}` },
};

export default function AdminDashboard() {
  const { admin, adminLogout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const [tab, setTab] = useState(TABS.some((item) => item.id === requestedTab) ? requestedTab : 'overview');

  const [overview, setOverview] = useState(null);
  const [places, setPlaces] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const fetchTab = useCallback(
    async (which, silent = false) => {
      if (!silent) setLoading(true);
      setError('');
      try {
        if (which === 'overview') {
          setOverview(await api('/admin/overview'));
        } else if (which === 'places') {
          setPlaces((await api('/admin/places')).places || []);
        } else if (which === 'businesses') {
          setBusinesses((await api('/admin/businesses')).businesses || []);
        } else if (which === 'users') {
          setUsers((await api('/admin/users')).users || []);
        } else if (which === 'reviews') {
          setReviews((await api('/admin/reviews')).reviews || []);
        } else if (which === 'messages') {
          setMessages((await api('/admin/messages')).messages || []);
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          toast('Your admin session has ended. Please log in again.', 'info');
          try {
            await adminLogout();
          } catch {
            /* ignore */
          }
          navigate('/admin/login', { replace: true });
          return;
        }
        setError(err.message);
        toast(err.message, 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [adminLogout, navigate, toast]
  );

  useEffect(() => {
    fetchTab(tab);
  }, [tab, fetchTab]);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams(next === 'overview' ? {} : { tab: next }, { replace: true });
  };

  const handleSaved = async () => {
    setModal(null);
    await fetchTab(tab, true);
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
      toast('You have been logged out of the admin dashboard.', 'info');
      navigate('/admin/login', { replace: true });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const [deleting, setDeleting] = useState(false);

  const closeDelete = () => {
    if (deleting) return;
    setPendingDelete(null);
  };

  const handleDelete = (kind, item) => {
    setPendingDelete({ kind, item });
  };

  const confirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    const { kind, item } = pendingDelete;
    setDeleting(true);
    try {
      const data = await api(DELETE_CONFIG[kind].path(item), { method: 'DELETE' });
      toast(data.message, 'success');
      setPendingDelete(null);
      await fetchTab(tab, true);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const retryNotice = (message) => (
    <div className="notice notice-error" role="alert">
      <span>{message}</span>
      <button type="button" className="text-link" onClick={() => fetchTab(tab)}>
        Try again
      </button>
    </div>
  );

  const renderOverview = () => {
    if (loading && !overview) return <PageLoader label="Loading dashboard overview…" />;
    if (error && !overview) return retryNotice(error);
    if (!overview) return null;
    const { stats, recentReviews, recentPlaces, recentBusinesses, placeByCategory, businessByCategory } = overview;

    return (
      <>
        <div className="admin-page-head">
          <div>
            <span className="eyebrow">At a glance</span>
            <h1>Dashboard overview</h1>
            <p>Welcome back, {admin?.name?.split(' ')[0]}. Here is how the portal is doing today.</p>
          </div>
          <div className="admin-head-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModal({ type: 'place', item: null })}>
              <Plus size={15} /> Add destination
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'business', item: null })}>
              <Plus size={15} /> Add business
            </button>
          </div>
        </div>

        <div className="admin-stat-grid">
          <div className="admin-stat-card">
            <span className="admin-stat-icon icon-teal">
              <Users size={22} />
            </span>
            <div>
              <small>Registered users</small>
              <strong>{stats.users}</strong>
              <span>People with portal accounts</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon icon-amber">
              <MapPin size={22} />
            </span>
            <div>
              <small>Tourist destinations</small>
              <strong>{stats.places}</strong>
              <span>Across {placeByCategory.length} categories</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon icon-green">
              <Store size={22} />
            </span>
            <div>
              <small>Local businesses</small>
              <strong>{stats.businesses}</strong>
              <span>Across {businessByCategory.length} categories</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-icon icon-gold">
              <Star size={22} />
            </span>
            <div>
              <small>Reviews &amp; ratings</small>
              <strong>{stats.reviews}</strong>
              <span>Average {formatRating(stats.averageRating)} / 5</span>
            </div>
          </div>
        </div>

        <div className="admin-grid-2">
          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Recent destinations</h2>
              <button type="button" className="text-link" onClick={() => switchTab('places')}>
                Manage all
              </button>
            </div>
            <div className="recent-list">
              {recentPlaces.map((place) => (
                <a
                  key={place.id}
                  href={`/places/${place.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="recent-row"
                >
                  <img src={place.image_url} alt="" onError={imageFallback} />
                  <div>
                    <strong>{place.name}</strong>
                    <span>
                      <MapPin size={12} /> {place.location}
                    </span>
                  </div>
                  <span className="badge badge-category">{place.category}</span>
                </a>
              ))}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Recently added businesses</h2>
              <button type="button" className="text-link" onClick={() => switchTab('businesses')}>
                Manage all
              </button>
            </div>
            <div className="recent-list">
              {recentBusinesses.map((business) => (
                <a
                  key={business.id}
                  href={`/businesses/${business.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="recent-row"
                >
                  <img src={business.image_url} alt="" onError={imageFallback} />
                  <div>
                    <strong>{business.name}</strong>
                    <span>
                      <MapPin size={12} /> {business.location}
                    </span>
                  </div>
                  <span className="badge badge-category">{business.category}</span>
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="admin-grid-2">
          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Latest reviews</h2>
              <button type="button" className="text-link" onClick={() => switchTab('reviews')}>
                Manage reviews
              </button>
            </div>
            <div className="admin-review-list">
              {recentReviews.map((review) => (
                <div className="admin-review-row" key={review.id}>
                  <span className="avatar avatar-sm">{initials(review.user_name)}</span>
                  <div>
                    <div className="admin-review-top">
                      <strong>{review.user_name}</strong>
                      <RatingStars value={review.rating} size={13} />
                    </div>
                    <span className="admin-review-target">
                      {review.target_type === 'place' ? 'Place' : 'Business'} · {review.target_name}
                    </span>
                    <p>{review.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-card-head">
              <h2>Listings by category</h2>
            </div>
            <div className="category-bars">
              <h3>Destinations</h3>
              {placeByCategory.map((row) => (
                <div className="cat-bar-row" key={row.category}>
                  <span>{row.category}</span>
                  <div className="cat-bar-track">
                    <div style={{ width: `${stats.places ? (row.count / stats.places) * 100 : 0}%` }} />
                  </div>
                  <strong>{row.count}</strong>
                </div>
              ))}
              <h3>Businesses</h3>
              {businessByCategory.map((row) => (
                <div className="cat-bar-row" key={row.category}>
                  <span>{row.category}</span>
                  <div className="cat-bar-track">
                    <div style={{ width: `${stats.businesses ? (row.count / stats.businesses) * 100 : 0}%` }} />
                  </div>
                  <strong>{row.count}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      </>
    );
  };

  const renderPlaces = () => (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Content</span>
          <h1>Tourist destinations</h1>
          <p>{places.length} {places.length === 1 ? 'destination is' : 'destinations are'} published on the portal.</p>
        </div>
        <div className="admin-head-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetchTab('places', true)}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'place', item: null })}>
            <Plus size={15} /> Add destination
          </button>
        </div>
      </div>
      {error && retryNotice(error)}
      {loading ? (
        <PageLoader label="Loading destinations…" />
      ) : places.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No destinations yet"
          text="Add your first tourist destination to get the portal started."
          action={
            <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'place', item: null })}>
              <Plus size={16} /> Add destination
            </button>
          }
        />
      ) : (
        <div className="admin-card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Category</th>
                  <th>Entry fee</th>
                  <th>Rating</th>
                  <th>Featured</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {places.map((place) => (
                  <tr key={place.id}>
                    <td>
                      <div className="table-entity">
                        <img src={place.image_url} alt="" onError={imageFallback} />
                        <div>
                          <strong>{place.name}</strong>
                          <span>{place.location}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-category">{place.category}</span></td>
                    <td className="td-muted">{place.entry_fee}</td>
                    <td>
                      <div className="table-rating">
                        <RatingStars value={Number(place.average_rating)} size={13} />
                        <span>{Number(place.average_rating) > 0 ? `${formatRating(place.average_rating)} (${place.review_count})` : 'No reviews'}</span>
                      </div>
                    </td>
                    <td>{place.featured ? <span className="badge badge-featured">Featured</span> : <span className="td-muted">No</span>}</td>
                    <td>
                      <div className="table-actions">
                        <a
                          href={`/places/${place.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="table-icon-btn"
                          title="View public page"
                          aria-label={`View ${place.name} public page`}
                        >
                          <ExternalLink size={15} />
                        </a>
                        <button
                          type="button"
                          className="table-icon-btn"
                          title="Edit destination"
                          aria-label={`Edit ${place.name}`}
                          onClick={() => setModal({ type: 'place', item: place })}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="table-icon-btn danger"
                          title="Delete destination"
                          aria-label={`Delete ${place.name}`}
                          onClick={() => handleDelete('place', place)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );

  const renderBusinesses = () => (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Content</span>
          <h1>Local businesses</h1>
          <p>{businesses.length} {businesses.length === 1 ? 'business is' : 'businesses are'} listed in the directory.</p>
        </div>
        <div className="admin-head-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetchTab('businesses', true)}>
            <RefreshCw size={15} /> Refresh
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'business', item: null })}>
            <Plus size={15} /> Add business
          </button>
        </div>
      </div>
      {error && retryNotice(error)}
      {loading ? (
        <PageLoader label="Loading businesses…" />
      ) : businesses.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No businesses yet"
          text="Add a restaurant, homestay, shop or local service to start the directory."
          action={
            <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'business', item: null })}>
              <Plus size={16} /> Add business
            </button>
          }
        />
      ) : (
        <div className="admin-card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Category</th>
                  <th>Contact</th>
                  <th>Rating</th>
                  <th>Featured</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {businesses.map((business) => (
                  <tr key={business.id}>
                    <td>
                      <div className="table-entity">
                        <img src={business.image_url} alt="" onError={imageFallback} />
                        <div>
                          <strong>{business.name}</strong>
                          <span>{business.location}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-category">{business.category}</span></td>
                    <td className="td-muted">
                      <span className="td-block">{business.phone}</span>
                      <span className="td-block">{business.email || '—'}</span>
                    </td>
                    <td>
                      <div className="table-rating">
                        <RatingStars value={Number(business.average_rating)} size={13} />
                        <span>{Number(business.average_rating) > 0 ? `${formatRating(business.average_rating)} (${business.review_count})` : 'No reviews'}</span>
                      </div>
                    </td>
                    <td>{business.featured ? <span className="badge badge-featured">Featured</span> : <span className="td-muted">No</span>}</td>
                    <td>
                      <div className="table-actions">
                        <a
                          href={`/businesses/${business.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="table-icon-btn"
                          title="View public page"
                          aria-label={`View ${business.name} public page`}
                        >
                          <ExternalLink size={15} />
                        </a>
                        <button
                          type="button"
                          className="table-icon-btn"
                          title="Edit business"
                          aria-label={`Edit ${business.name}`}
                          onClick={() => setModal({ type: 'business', item: business })}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="table-icon-btn danger"
                          title="Delete business"
                          aria-label={`Delete ${business.name}`}
                          onClick={() => handleDelete('business', business)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );

  const renderUsers = () => (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Community</span>
          <h1>Registered users</h1>
          <p>{users.length} {users.length === 1 ? 'traveller has' : 'travellers have'} created an account on the portal.</p>
        </div>
        <div className="admin-head-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetchTab('users', true)}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>
      {error && retryNotice(error)}
      {loading ? (
        <PageLoader label="Loading registered users…" />
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users yet" text="New registrations will appear here." />
      ) : (
        <div className="admin-card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>Reviews</th>
                  <th>Favourites</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="table-user">
                        <span className="avatar avatar-sm">{initials(user.name)}</span>
                        <strong>{user.name}</strong>
                      </div>
                    </td>
                    <td className="td-muted">{user.email}</td>
                    <td className="td-muted">{user.phone || '—'}</td>
                    <td className="td-muted">{formatDate(user.created_at)}</td>
                    <td><span className="count-badge">{user.review_count}</span></td>
                    <td><span className="count-badge count-badge-soft">{user.favourite_count}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );

  const renderReviews = () => (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Moderation</span>
          <h1>Customer reviews</h1>
          <p>Read what travellers are saying and remove anything that breaks the community rules.</p>
        </div>
        <div className="admin-head-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetchTab('reviews', true)}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>
      {error && retryNotice(error)}
      {loading ? (
        <PageLoader label="Loading reviews…" />
      ) : reviews.length === 0 ? (
        <EmptyState icon={Star} title="No reviews yet" text="Reviews written by registered users will appear here." />
      ) : (
        <div className="admin-card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reviewer</th>
                  <th>Reviewed</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <div className="table-user">
                        <span className="avatar avatar-sm">{initials(review.user_name)}</span>
                        <div>
                          <strong>{review.user_name}</strong>
                          <span className="td-block td-muted">{review.user_email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-category">
                        {review.target_type === 'place' ? 'Place' : 'Business'}
                      </span>
                      <span className="td-block td-strong">{review.target_name || 'Deleted listing'}</span>
                    </td>
                    <td>
                      <div className="table-rating">
                        <RatingStars value={review.rating} size={13} />
                        <span>{review.rating}/5</span>
                      </div>
                    </td>
                    <td className="td-comment">{review.comment}</td>
                    <td className="td-muted">{formatDate(review.updated_at || review.created_at)}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="table-icon-btn danger"
                          title="Delete review"
                          aria-label={`Delete review by ${review.user_name}`}
                          onClick={() => handleDelete('review', review)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );

  const renderMessages = () => (
    <>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Inbox</span>
          <h1>Contact messages</h1>
          <p>Questions, listing requests and feedback sent through the Contact Us page.</p>
        </div>
        <div className="admin-head-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => fetchTab('messages', true)}>
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>
      {error && retryNotice(error)}
      {loading ? (
        <PageLoader label="Loading messages…" />
      ) : messages.length === 0 ? (
        <EmptyState icon={Mail} title="No messages yet" text="New messages from the contact form will land here." />
      ) : (
        <div className="message-grid">
          {messages.map((message) => (
            <article className="message-card" key={message.id}>
              <div className="message-head">
                <div className="table-user">
                  <span className="avatar avatar-sm">{initials(message.name)}</span>
                  <div>
                    <strong>{message.name}</strong>
                    <a href={`mailto:${message.email}`} className="td-block">
                      {message.email}
                    </a>
                  </div>
                </div>
                <div className="message-meta">
                  <span>{formatDate(message.created_at, true)}</span>
                  <button
                    type="button"
                    className="table-icon-btn danger"
                    title="Delete message"
                    aria-label={`Delete message from ${message.name}`}
                    onClick={() => handleDelete('message', message)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <h3>{message.subject}</h3>
              <p>{message.message}</p>
              <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="btn btn-outline btn-sm">
                <Mail size={15} /> Reply by email
              </a>
            </article>
          ))}
        </div>
      )}
    </>
  );

  const content = {
    overview: renderOverview,
    places: renderPlaces,
    businesses: renderBusinesses,
    users: renderUsers,
    reviews: renderReviews,
    messages: renderMessages,
  }[tab];

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div className="admin-brand-group">
            <Logo to="/admin" />
            <span className="admin-badge">
              <ShieldCheck size={15} /> Admin Dashboard
            </span>
          </div>
          <div className="admin-top-actions">
            <Link to="/" className="btn btn-ghost btn-sm admin-view-site">
              <ExternalLink size={15} /> View website
            </Link>
            <span className="admin-user">
              <span className="avatar avatar-sm admin-avatar">{initials(admin?.name)}</span>
              <span className="admin-user-name">{admin?.name}</span>
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={15} /> Log out
            </button>
          </div>
        </div>
      </header>

      <div className="container admin-layout">
        <aside className="admin-sidebar" aria-label="Admin sections">
          <div className="admin-side-title">Manage portal</div>
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-nav-btn ${tab === id ? 'is-active' : ''}`}
              onClick={() => switchTab(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === 'reviews' && overview?.stats?.reviews ? (
                <span className="admin-nav-count">{overview.stats.reviews}</span>
              ) : null}
              {id === 'messages' && overview?.stats?.messages ? (
                <span className="admin-nav-count">{overview.stats.messages}</span>
              ) : null}
            </button>
          ))}
          <div className="admin-side-note">
            Changes made here are saved to the portal database immediately and appear on the public website.
          </div>
        </aside>

        <main className="admin-main">{content()}</main>
      </div>

      {modal && (
        <AdminFormModal
          type={modal.type}
          item={modal.item}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}

      {pendingDelete && (
        <Modal title={`Delete this ${DELETE_CONFIG[pendingDelete.kind].label}?`} onClose={closeDelete} size="sm">
          <div className="modal-body">
            <p className="confirm-text">
              This {DELETE_CONFIG[pendingDelete.kind].label} will be removed permanently. This cannot be undone.
            </p>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={closeDelete} disabled={deleting}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
              <Trash2 size={16} /> {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

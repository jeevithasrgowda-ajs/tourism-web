import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import { RatingInput, RatingStars } from './StarRating.jsx';
import { api } from '../lib/api.js';
import { formatDate, initials } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ReviewSection({ targetType, targetId, targetName, reviews, summary, myReview, onChanged }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [rating, setRating] = useState(myReview?.rating || 0);
  const [comment, setComment] = useState(myReview?.comment || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRating(myReview?.rating || 0);
    setComment(myReview?.comment || '');
    setError('');
  }, [targetId, myReview?.id, myReview?.updated_at]);

  const average = Number(summary?.average || 0);
  const count = Number(summary?.count || 0);
  const distribution = summary?.distribution || [];

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!rating) {
      setError('Please choose a star rating from 1 to 5.');
      return;
    }
    if (comment.trim().length < 4) {
      setError('Please write a short review (at least 4 characters).');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const endpoint = targetType === 'place' ? 'places' : 'businesses';
      const data = await api(`/${endpoint}/${targetId}/reviews`, {
        method: 'POST',
        body: { rating, comment: comment.trim() },
      });
      toast(data.message, 'success');
      await onChanged();
    } catch (err) {
      if (err.status === 401) {
        setError('Your session has expired. Please log in again to post your review.');
      } else {
        setError(err.message);
        toast(err.message, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="review-section" aria-labelledby="reviews-title">
      <div className="section-heading-row">
        <div>
          <span className="eyebrow">Traveller stories</span>
          <h2 id="reviews-title">Reviews &amp; ratings</h2>
        </div>
        <span className="review-count-pill">
          <MessageSquare size={15} /> {count} {count === 1 ? 'review' : 'reviews'}
        </span>
      </div>

      <div className="review-overview">
        <div className="review-score">
          <strong>{count ? average.toFixed(1) : '—'}</strong>
          <RatingStars value={average} size={18} />
          <span>Based on {count} traveller {count === 1 ? 'review' : 'reviews'}</span>
        </div>
        <div className="review-bars">
          {distribution.map((row) => (
            <div className="review-bar-row" key={row.stars}>
              <span className="review-bar-label">{row.stars} star</span>
              <div className="review-bar-track">
                <div
                  className="review-bar-fill"
                  style={{ width: `${count ? (row.count / count) * 100 : 0}%` }}
                />
              </div>
              <span className="review-bar-count">{row.count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="review-form-card">
        {user ? (
          <form onSubmit={handleSubmit} noValidate>
            <div className="review-form-head">
              <div>
                <h3>{myReview ? 'Update your review' : `Share your experience at ${targetName}`}</h3>
                <p>
                  {myReview
                    ? 'You have already reviewed this place. Change your rating or words and save again.'
                    : 'Your honest review helps other travellers and supports local hosts.'}
                </p>
              </div>
            </div>
            <div className="form-group">
              <span className="form-label">Your rating</span>
              <RatingInput value={rating} onChange={setRating} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="review-comment">
                Your review
              </label>
              <textarea
                id="review-comment"
                className="form-control"
                rows="4"
                maxLength={1000}
                placeholder="What did you love? Any tips for other visitors?"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              <div className="form-hint-row">
                <span>{comment.trim().length < 4 ? 'At least 4 characters' : 'Looks good'}</span>
                <span>{comment.length}/1000</span>
              </div>
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <Loader2 size={17} className="spin" /> : <Send size={16} />}
              {submitting ? 'Saving review…' : myReview ? 'Update my review' : 'Publish review'}
            </button>
          </form>
        ) : (
          <div className="review-login-prompt">
            <span className="review-login-icon">
              <MessageSquare size={24} />
            </span>
            <div>
              <h3>Been here before? Share your experience.</h3>
              <p>Log in to rate {targetName} and help other travellers plan a better trip.</p>
            </div>
            <Link to="/login" state={{ from: `${location.pathname}${location.search}` }} className="btn btn-primary">
              Log in to review
            </Link>
          </div>
        )}
      </div>

      <div className="review-list">
        {reviews.length === 0 ? (
          <div className="review-empty">
            <MessageSquare size={22} />
            <p>No reviews yet. Be the first traveller to share your thoughts!</p>
          </div>
        ) : (
          reviews.map((review) => {
            const isMine = user && review.user_id === user.id;
            const edited = review.updated_at && review.updated_at !== review.created_at;
            return (
              <article className={`review-item ${isMine ? 'is-mine' : ''}`} key={review.id}>
                <span className="avatar review-avatar">{initials(review.user_name)}</span>
                <div className="review-content">
                  <div className="review-head">
                    <div>
                      <strong>{review.user_name}</strong>
                      {isMine && <span className="you-badge">You</span>}
                    </div>
                    <span className="review-date">
                      {formatDate(review.updated_at || review.created_at)}
                      {edited ? ' · edited' : ''}
                    </span>
                  </div>
                  <RatingStars value={review.rating} size={14} />
                  <p>{review.comment}</p>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

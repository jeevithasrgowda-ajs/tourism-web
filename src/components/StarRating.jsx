import { useState } from 'react';
import { Star } from 'lucide-react';

export function RatingStars({ value = 0, size = 15 }) {
  const safe = Math.max(0, Math.min(5, Number(value) || 0));
  return (
    <span className="stars" role="img" aria-label={`${safe.toFixed(1)} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.max(0, Math.min(1, safe - index)) * 100;
        return (
          <span className="star-wrap" key={index} style={{ width: size, height: size }}>
            <Star size={size} className="star-base" strokeWidth={1.8} />
            <span className="star-fill" style={{ width: `${fill}%` }}>
              <Star size={size} fill="currentColor" strokeWidth={1.8} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function RatingInput({ value, onChange, size = 32 }) {
  const [hovered, setHovered] = useState(0);
  const shown = hovered || value || 0;
  const labels = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

  return (
    <div className="rating-input" onMouseLeave={() => setHovered(0)}>
      <div className="rating-input-stars" role="radiogroup" aria-label="Choose a star rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''} - ${labels[star]}`}
            className={`rating-star-btn ${star <= shown ? 'is-active' : ''}`}
            onMouseEnter={() => setHovered(star)}
            onFocus={() => setHovered(star)}
            onBlur={() => setHovered(0)}
            onClick={() => onChange(star)}
          >
            <Star size={size} fill={star <= shown ? 'currentColor' : 'none'} strokeWidth={1.8} />
          </button>
        ))}
      </div>
      <span className="rating-input-label">
        {shown ? `${shown} / 5 · ${labels[shown]}` : 'Tap a star to rate'}
      </span>
    </div>
  );
}

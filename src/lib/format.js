export function formatDate(value, withTime = false) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  if (withTime) {
    options.hour = 'numeric';
    options.minute = '2-digit';
  }
  return new Intl.DateTimeFormat('en-IN', options).format(date);
}

export function initials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function formatRating(value) {
  const number = Number(value || 0);
  return number > 0 ? number.toFixed(1) : 'New';
}

export function ratingLabel(value) {
  const number = Number(value || 0);
  if (number >= 4.5) return 'Outstanding';
  if (number >= 4) return 'Very good';
  if (number >= 3) return 'Good';
  if (number > 0) return 'Fair';
  return 'No ratings yet';
}

export function imageFallback(event) {
  if (event.currentTarget.dataset.fallbackApplied) return;
  event.currentTarget.dataset.fallbackApplied = 'true';
  event.currentTarget.src = '/images/placeholder.svg';
}

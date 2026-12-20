import { useEffect, useRef, useState } from 'react';
import { Loader2, Plus, Save, Upload } from 'lucide-react';
import Modal from './Modal.jsx';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { BUSINESS_CATEGORIES, PLACE_CATEGORIES, SAMPLE_IMAGES } from '../lib/constants.js';
import { imageFallback } from '../lib/format.js';

const emptyPlace = {
  name: '',
  category: PLACE_CATEGORIES[0],
  location: '',
  description: '',
  long_description: '',
  image_url: '',
  opening_hours: '',
  entry_fee: '',
  best_time: '',
  highlights: '',
  map_link: '',
  featured: false,
};

const emptyBusiness = {
  name: '',
  category: BUSINESS_CATEGORIES[0],
  location: '',
  address: '',
  description: '',
  image_url: '',
  phone: '',
  email: '',
  opening_hours: '',
  map_link: '',
  featured: false,
};

function FieldError({ message }) {
  if (!message) return null;
  return <span className="field-error">{message}</span>;
}

export default function AdminFormModal({ type, item, onClose, onSaved }) {
  const isPlace = type === 'place';
  const isEdit = Boolean(item);
  const { toast } = useToast();

  // Tracks the auto-generated Google Maps link and the name/location it was
  // built from. They stay null when the user has typed a custom link, so the
  // form only refreshes the link for people who never changed it.
  const autoMapLink = useRef(null);
  const autoKey = useRef(null);

  const [form, setForm] = useState(() => {
    const base = isPlace ? emptyPlace : emptyBusiness;
    if (!item) return { ...base };
    return { ...base, ...item, featured: Boolean(item.featured) };
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isEdit && item) {
      const key = isPlace ? `${item.name} ${item.location}` : `${item.name} ${item.address}`;
      const isAuto =
        !item.map_link ||
        String(item.map_link).startsWith('https://www.google.com/maps/search/?api=1&query=');
      if (isAuto) {
        autoMapLink.current = item.map_link || '';
        autoKey.current = key;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const key = isPlace ? `${form.name} ${form.location}` : `${form.name} ${form.address}`;
    const generated = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(key)}`;
    if (
      autoMapLink.current !== null &&
      (form.map_link === autoMapLink.current || form.map_link === '') &&
      key !== autoKey.current
    ) {
      setForm((current) => ({ ...current, map_link: generated }));
      autoMapLink.current = generated;
      autoKey.current = key;
    } else if (
      autoMapLink.current !== null &&
      form.map_link !== autoMapLink.current &&
      form.map_link !== ''
    ) {
      // The user typed a custom link, so stop auto-refreshing.
      autoMapLink.current = null;
      autoKey.current = null;
    } else if (autoMapLink.current !== null) {
      autoKey.current = key;
    }
  }, [form.name, form.location, form.address]);

  const update = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read the image file.'));
        reader.readAsDataURL(file);
      });
      const data = await api('/admin/uploads', { method: 'POST', body: { data: dataUrl } });
      setForm((current) => ({ ...current, image_url: data.url }));
      toast('Image uploaded.', 'success');
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setErrors({});
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        image_url: form.image_url.trim() || '/images/placeholder.svg',
      };
      const endpoint = isPlace ? 'places' : 'businesses';
      const data = await api(`/admin/${endpoint}${isEdit ? `/${item.id}` : ''}`, {
        method: isEdit ? 'PUT' : 'POST',
        body: payload,
      });
      toast(data.message, 'success');
      await onSaved();
    } catch (err) {
      setError(err.message);
      setErrors(err.fields || {});
      setSubmitting(false);
    }
  };

  const noun = isPlace ? 'destination' : 'business';

  return (
    <Modal
      title={isEdit ? `Edit ${noun}` : `Add new ${noun}`}
      subtitle={
        isPlace
          ? 'Fields marked * are required. The public page updates as soon as you save.'
          : 'Fields marked * are required. This listing will appear in the local business directory.'
      }
      onClose={onClose}
    >
      <form className="admin-form" onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="admin-name">
                {isPlace ? 'Place name *' : 'Business name *'}
              </label>
              <input
                id="admin-name"
                className="form-control"
                type="text"
                placeholder={isPlace ? 'e.g. Mysore Palace' : 'e.g. Hotel Mylari'}
                value={form.name}
                onChange={update('name')}
              />
              <FieldError message={errors.name} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="admin-category">
                Category *
              </label>
              <select id="admin-category" className="form-control" value={form.category} onChange={update('category')}>
                {(isPlace ? PLACE_CATEGORIES : BUSINESS_CATEGORIES).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <FieldError message={errors.category} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="admin-location">
                Short location *
              </label>
              <input
                id="admin-location"
                className="form-control"
                type="text"
                placeholder={isPlace ? 'e.g. Chamundi Hill, Mysuru' : 'e.g. Nazarbad, Mysuru'}
                value={form.location}
                onChange={update('location')}
              />
              <FieldError message={errors.location} />
            </div>
            {isPlace ? (
              <div className="form-group">
                <label className="form-label" htmlFor="admin-fee">
                  Entry fee *
                </label>
                <input
                  id="admin-fee"
                  className="form-control"
                  type="text"
                  placeholder="e.g. ₹50 adults · Free for children"
                  value={form.entry_fee}
                  onChange={update('entry_fee')}
                />
                <FieldError message={errors.entry_fee} />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label" htmlFor="admin-phone">
                  Phone *
                </label>
                <input
                  id="admin-phone"
                  className="form-control"
                  type="tel"
                  placeholder="+91 90000 10000"
                  value={form.phone}
                  onChange={update('phone')}
                />
                <FieldError message={errors.phone} />
              </div>
            )}
          </div>

          {!isPlace && (
            <div className="form-group">
              <label className="form-label" htmlFor="admin-address">
                Full address *
              </label>
              <input
                id="admin-address"
                className="form-control"
                type="text"
                placeholder="Street, area, city, PIN"
                value={form.address}
                onChange={update('address')}
              />
              <FieldError message={errors.address} />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="admin-description">
              Short description * <span className="optional">(shown on cards, 20–2000 characters)</span>
            </label>
            <textarea
              id="admin-description"
              className="form-control"
              rows="3"
              placeholder="A short, inviting summary for cards and search results."
              value={form.description}
              onChange={update('description')}
            />
            <FieldError message={errors.description} />
          </div>

          {isPlace && (
            <div className="form-group">
              <label className="form-label" htmlFor="admin-long-description">
                Full story <span className="optional">(optional, shown on the details page)</span>
              </label>
              <textarea
                id="admin-long-description"
                className="form-control"
                rows="6"
                placeholder="Write two or three short paragraphs. Leave a blank line between paragraphs."
                value={form.long_description}
                onChange={update('long_description')}
              />
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="admin-hours">
                Opening hours *
              </label>
              <input
                id="admin-hours"
                className="form-control"
                type="text"
                placeholder={isPlace ? 'e.g. 9:00 AM – 6:00 PM (closed on Tuesdays)' : 'e.g. 8:00 AM – 10:00 PM'}
                value={form.opening_hours}
                onChange={update('opening_hours')}
              />
              <FieldError message={errors.opening_hours} />
            </div>
            {isPlace ? (
              <div className="form-group">
                <label className="form-label" htmlFor="admin-best-time">
                  Best time to visit
                </label>
                <input
                  id="admin-best-time"
                  className="form-control"
                  type="text"
                  placeholder="e.g. October to March, early morning"
                  value={form.best_time}
                  onChange={update('best_time')}
                />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label" htmlFor="admin-email">
                  Email <span className="optional">(optional)</span>
                </label>
                <input
                  id="admin-email"
                  className="form-control"
                  type="email"
                  placeholder="hello@business.in"
                  value={form.email}
                  onChange={update('email')}
                />
                <FieldError message={errors.email} />
              </div>
            )}
          </div>

          {isPlace && (
            <div className="form-group">
              <label className="form-label" htmlFor="admin-highlights">
                Highlights <span className="optional">(separate with commas)</span>
              </label>
              <input
                id="admin-highlights"
                className="form-control"
                type="text"
                placeholder="e.g. Musical fountain, boating, sunset viewpoint"
                value={form.highlights}
                onChange={update('highlights')}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="admin-image">
              Image path or URL
            </label>
            <div className="image-url-row">
              <input
                id="admin-image"
                className="form-control"
                type="text"
                list="sample-image-options"
                placeholder="/images/mysore-palace.webp or https://…"
                value={form.image_url}
                onChange={update('image_url')}
              />
              <img src={form.image_url || '/images/placeholder.svg'} alt="Listing preview" onError={imageFallback} />
            </div>
            <datalist id="sample-image-options">
              {SAMPLE_IMAGES.map((src) => (
                <option key={src} value={src} />
              ))}
            </datalist>
            <div className="image-upload-row">
              <label className="btn btn-outline btn-sm image-upload-btn" htmlFor="admin-image-file">
                {uploading ? <Loader2 size={16} className="spin" /> : <Upload size={16} />}
                {uploading ? 'Uploading…' : 'Upload image'}
              </label>
              <input
                id="admin-image-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                disabled={uploading || submitting}
                hidden
              />
              <span className="form-hint">Upload a photo (JPEG, PNG, WebP or GIF, up to 5 MB). It is resized and converted to WebP. Or pick a sample / paste a URL above. Blank uses a placeholder.</span>
            </div>
            <FieldError message={errors.image_url} />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-map">
              Google Maps link <span className="optional">(optional)</span>
            </label>
            <input
              id="admin-map"
              className="form-control"
              type="url"
              placeholder="Leave blank to create a Google Maps search link automatically"
              value={form.map_link}
              onChange={update('map_link')}
            />
            <FieldError message={errors.map_link} />
          </div>

          <label className="checkbox-row">
            <input type="checkbox" checked={form.featured} onChange={update('featured')} />
            <span>
              <strong>Feature this {noun}</strong>
              <small>Featured items are highlighted on the homepage and at the top of listings.</small>
            </span>
          </label>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? <Loader2 size={17} className="spin" /> : isEdit ? <Save size={16} /> : <Plus size={17} />}
            {submitting ? 'Saving…' : isEdit ? `Save changes` : `Add ${noun}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}

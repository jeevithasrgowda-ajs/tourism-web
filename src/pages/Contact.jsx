import { useState } from 'react';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';

const initialForm = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.subject.trim().length < 3) next.subject = 'Please enter a subject.';
    if (form.message.trim().length < 10) next.message = 'Please write at least 10 characters.';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = await api('/contact', {
        method: 'POST',
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        },
      });
      setSuccess(data.message);
      toast('Message sent successfully!', 'success');
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title="We’d love to hear from you."
        subtitle="Suggest a hidden gem, ask a question about the portal, or tell us how we can make local travel even easier."
      />

      <section className="section section-list">
        <div className="container contact-grid">
          <div className="contact-info">
            <span className="eyebrow">Let’s talk</span>
            <h2>Reach the team behind the portal</h2>
            <p className="contact-lead">
              Whether you are a traveller with a tip or a local business owner who wants to be listed, drop us a
              message. We usually reply within two working days.
            </p>

            <ul className="contact-cards">
              <li>
                <span className="contact-icon">
                  <MapPin size={20} />
                </span>
                <div>
                  <strong>Visit us</strong>
                  <p>Mysuru &amp; Kodagu, Karnataka, India</p>
                </div>
              </li>
              <li>
                <span className="contact-icon">
                  <Phone size={20} />
                </span>
                <div>
                  <strong>Call us</strong>
                  <p>
                    <a href="tel:+918210000000">+91 821 000 0000</a>
                  </p>
                </div>
              </li>
              <li>
                <span className="contact-icon">
                  <Mail size={20} />
                </span>
                <div>
                  <strong>Email us</strong>
                  <p>
                    <a href="mailto:hello@slbtp.in">hello@slbtp.in</a>
                  </p>
                </div>
              </li>
              <li>
                <span className="contact-icon">
                  <Clock size={20} />
                </span>
                <div>
                  <strong>Support hours</strong>
                  <p>Monday to Saturday, 9:00 AM – 6:00 PM IST</p>
                </div>
              </li>
            </ul>

            <div className="contact-note">
              <strong>Want your business listed?</strong>
              <p>
                Choose “List my business” as the subject and share your name, location, category and phone number.
                Our team will get back to you with the next steps.
              </p>
            </div>
          </div>

          <div className="contact-form-card">
            <h2>Send us a message</h2>
            <p>Fill in the form and we will get back to you by email.</p>

            {success && (
              <div className="notice notice-success" role="status">
                <CheckCircle2 size={19} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-name">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    className="form-control"
                    type="text"
                    autoComplete="name"
                    placeholder="Full name"
                    value={form.name}
                    onChange={update('name')}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-email">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    className="form-control"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={update('email')}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-subject">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  className="form-control"
                  type="text"
                  placeholder="e.g. List my business, Suggest a place, Feedback"
                  value={form.subject}
                  onChange={update('subject')}
                />
                {errors.subject && <span className="field-error">{errors.subject}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  className="form-control"
                  rows="6"
                  placeholder="Tell us a little more…"
                  value={form.message}
                  onChange={update('message')}
                />
                {errors.message ? (
                  <span className="field-error">{errors.message}</span>
                ) : (
                  <span className="form-hint">{form.message.length} characters (minimum 10)</span>
                )}
              </div>

              {error && (
                <div className="form-error" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? <Loader2 size={18} className="spin" /> : <Send size={17} />}
                {submitting ? 'Sending your message…' : 'Send message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}

import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, Phone, User, UserPlus } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.phone.trim() && !/^[+\d][\d\s\-()]{6,20}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid phone number (7–20 digits).';
    }
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      next.password = 'Include at least one letter and one number.';
    }
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      toast(data.message, 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      image="/images/market.webp"
      badge="Join the community"
      heading="Travel deeper. Support local."
      text="Create a free account to plan your trip, save hidden gems and share honest reviews with fellow travellers."
      points={[
        'One wishlist for places and local businesses',
        'Reviews with 1–5 star ratings',
        'A personal dashboard that keeps it all together',
      ]}
    >
      <span className="eyebrow">Create account</span>
      <h1>Start your local journey</h1>
      <p className="auth-subtitle">It takes less than a minute, and it is completely free.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="register-name">
            Full name
          </label>
          <div className="input-icon">
            <User size={17} aria-hidden="true" />
            <input
              id="register-name"
              className="form-control"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ananya Rao"
              value={form.name}
              onChange={update('name')}
            />
          </div>
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="register-email">
              Email address
            </label>
            <div className="input-icon">
              <Mail size={17} aria-hidden="true" />
              <input
                id="register-email"
                className="form-control"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={update('email')}
              />
            </div>
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="register-phone">
              Phone <span className="optional">(optional)</span>
            </label>
            <div className="input-icon">
              <Phone size={17} aria-hidden="true" />
              <input
                id="register-phone"
                className="form-control"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98450 00000"
                value={form.phone}
                onChange={update('phone')}
              />
            </div>
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <div className="input-icon">
              <Lock size={17} aria-hidden="true" />
              <input
                id="register-password"
                className="form-control"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={update('password')}
              />
            </div>
            {errors.password ? (
              <span className="field-error">{errors.password}</span>
            ) : (
              <span className="form-hint">Use 8+ characters with a letter and a number.</span>
            )}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="register-confirm">
              Confirm password
            </label>
            <div className="input-icon">
              <Lock size={17} aria-hidden="true" />
              <input
                id="register-confirm"
                className="form-control"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={form.confirm}
                onChange={update('confirm')}
              />
            </div>
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </div>
        </div>

        <label className="show-password-check">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
          <span>
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />} Show passwords
          </span>
        </label>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
          {submitting ? <Loader2 size={18} className="spin" /> : <UserPlus size={18} />}
          {submitting ? 'Creating your account…' : 'Create my account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in instead</Link>
      </p>
    </AuthShell>
  );
}

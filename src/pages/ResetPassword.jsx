import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ResetPassword() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!token) {
      setError('Missing reset token. Please use the link from your email.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');
      setDone(true);
      toast(data.message, 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      image="/images/hero.webp"
      badge="Account recovery"
      heading="Choose a new password."
      text="Set a strong password you have not used before."
      points={['At least 8 characters', 'Link works once', 'Old sessions stay signed out']}
    >
      <span className="eyebrow">Reset password</span>
      <h1>Set a new password</h1>
      <p className="auth-subtitle">Enter and confirm your new password.</p>

      {done ? (
        <div className="form-success" role="status">
          <p>Your password has been updated. You can now log in.</p>
          <p className="auth-switch">
            <Link to="/login">Go to login</Link>
          </p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-password">New password</label>
            <div className="input-icon">
              <Lock size={17} aria-hidden="true" />
              <input
                id="reset-password"
                className="form-control"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="input-icon-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-confirm">Confirm password</label>
            <div className="input-icon">
              <Lock size={17} aria-hidden="true" />
              <input
                id="reset-confirm"
                className="form-control"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repeat the password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </div>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? <Loader2 size={18} className="spin" /> : <Lock size={18} />}
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </form>
      )}

      <p className="auth-switch">
        <Link to="/login">Back to login</Link>
      </p>
    </AuthShell>
  );
}
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail, ShieldCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ForgotPassword() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong.');
      setSent(true);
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
      heading="We will help you get back in."
      text="Enter the email on your account and we will send a link to reset your password."
      points={['Secure, time-limited reset link', 'Works for user accounts', 'Link expires in one hour']}
    >
      <span className="eyebrow">Forgot password</span>
      <h1>Reset your password</h1>
      <p className="auth-subtitle">Enter your email to receive a reset link.</p>

      {sent ? (
        <div className="form-success" role="status">
          <p>If that email is registered, a reset link has been sent. Check your inbox.</p>
          <p className="auth-switch">
            <Link to="/login">Back to login</Link>
          </p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">Email address</label>
            <div className="input-icon">
              <Mail size={17} aria-hidden="true" />
              <input
                id="forgot-email"
                className="form-control"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
            {submitting ? <Loader2 size={18} className="spin" /> : <Mail size={18} />}
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="auth-switch">
        Remembered it? <Link to="/login">Log in</Link>
      </p>
      <p className="auth-admin-link">
        <ShieldCheck size={15} /> Administrator? <Link to="/admin/forgot-password">Reset admin password</Link>
      </p>
    </AuthShell>
  );
}
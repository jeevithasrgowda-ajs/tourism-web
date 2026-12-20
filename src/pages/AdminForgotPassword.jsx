import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail, ShieldCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AdminForgotPassword() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter the admin email address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/forgot-password', {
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
      image="/images/mysore-palace.webp"
      badge="Admin access"
      heading="Recover admin access."
      text="Enter the admin email and we will send a reset link."
      points={['Secure, time-limited reset link', 'Admin accounts only', 'Link expires in one hour']}
    >
      <span className="eyebrow eyebrow-admin">
        <ShieldCheck size={14} /> Administrator area
      </span>
      <h1>Reset admin password</h1>
      <p className="auth-subtitle">Enter the admin email to receive a reset link.</p>

      {sent ? (
        <div className="form-success" role="status">
          <p>If that email is registered, a reset link has been sent. Check your inbox.</p>
          <p className="auth-switch">
            <Link to="/admin/login">Back to admin login</Link>
          </p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-forgot-email">Admin email</label>
            <div className="input-icon">
              <Mail size={17} aria-hidden="true" />
              <input
                id="admin-forgot-email"
                className="form-control"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="btn btn-admin btn-lg btn-block" disabled={submitting}>
            {submitting ? <Loader2 size={18} className="spin" /> : <Mail size={18} />}
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="auth-switch">
        Remembered it? <Link to="/admin/login">Admin login</Link>
      </p>
    </AuthShell>
  );
}
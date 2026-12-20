import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AdminLogin() {
  const { admin, adminLogin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) return <Navigate to="/admin" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter the admin email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await adminLogin(email.trim(), password);
      toast(data.message, 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      image="/images/mysore-palace.webp"
      badge="Admin access"
      heading="Keep the portal accurate and useful."
      text="Manage destinations, local businesses, traveller reviews and community messages from one clear dashboard."
      points={[
        'Add, update and remove destinations and businesses',
        'View registered users and manage reviews',
        'See live totals for the whole portal',
      ]}
    >
      <span className="eyebrow eyebrow-admin">
        <ShieldCheck size={14} /> Administrator area
      </span>
      <h1>Admin login</h1>
      <p className="auth-subtitle">This area is for portal administrators only. User accounts cannot open it.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="admin-email">
            Admin email
          </label>
          <div className="input-icon">
            <Mail size={17} aria-hidden="true" />
            <input
              id="admin-email"
              className="form-control"
              type="email"
              autoComplete="username"
              placeholder="admin@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="admin-password">
            Password
          </label>
          <div className="input-icon">
            <Lock size={17} aria-hidden="true" />
            <input
              id="admin-password"
              className="form-control"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter admin password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              className="input-icon-btn"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn btn-admin btn-lg btn-block" disabled={submitting}>
          {submitting ? <Loader2 size={18} className="spin" /> : <ShieldCheck size={18} />}
          {submitting ? 'Checking credentials…' : 'Open admin dashboard'}
        </button>
      </form>

      <div className="demo-box demo-box-admin">
        <div>
          <strong>Demo administrator</strong>
          <p>
            Use <code>admin@slbtp.in</code> with the admin password given in your project notes.
          </p>
        </div>
      </div>

      <p className="auth-switch">
        Forgot your password? <a href="/admin/forgot-password">Reset it</a>
      </p>
      <p className="auth-switch">
        Looking for your personal account? <a href="/login">Go to user login</a>
      </p>
    </AuthShell>
  );
}

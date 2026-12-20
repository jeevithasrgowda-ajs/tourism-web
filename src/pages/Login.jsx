import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await login(email.trim(), password);
      toast(data.message, 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      image="/images/hero.webp"
      badge="Welcome back, traveller"
      heading="Your saved places are waiting."
      text="Log in to keep a wishlist of places you love, share reviews and help other travellers discover the real Mysuru and Kodagu."
      points={[
        'Save favourite destinations and local businesses',
        'Rate and review the places you visit',
        'Manage everything from your personal dashboard',
      ]}
    >
      <span className="eyebrow">User login</span>
      <h1>Log in to your account</h1>
      <p className="auth-subtitle">Enter your email and password to continue your journey.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="login-email">
            Email address
          </label>
          <div className="input-icon">
            <Mail size={17} aria-hidden="true" />
            <input
              id="login-email"
              className="form-control"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="login-password">
            Password
          </label>
          <div className="input-icon">
            <Lock size={17} aria-hidden="true" />
            <input
              id="login-password"
              className="form-control"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitting}>
          {submitting ? <Loader2 size={18} className="spin" /> : <LogIn size={18} />}
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <div className="demo-box">
        <div>
          <strong>Just exploring? Try the demo account</strong>
          <p>
            Use <code>demo@slbtp.in</code> with the demo password given in your project notes.
          </p>
        </div>
      </div>

      <p className="auth-switch">
        Forgot your password? <Link to="/forgot-password">Reset it</Link>
      </p>
      <p className="auth-switch">
        New to the portal? <Link to="/register">Create a free account</Link>
      </p>
      <p className="auth-admin-link">
        <ShieldCheck size={15} /> Are you an administrator? <Link to="/admin/login">Open admin login</Link>
      </p>
    </AuthShell>
  );
}

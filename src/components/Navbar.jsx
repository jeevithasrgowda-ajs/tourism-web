import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { initials } from '../lib/format.js';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/places', label: 'Explore Places' },
  { to: '/businesses', label: 'Local Businesses' },
  { to: '/favourites', label: 'Favourites' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      toast('You have been logged out. See you soon!', 'info');
      navigate('/');
    } catch (error) {
      toast(error.message, 'error');
    }
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container navbar">
        <Logo />
        <nav className="nav-links" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="nav-user" title="Open your dashboard">
                <span className="avatar avatar-sm">{initials(user.name)}</span>
                <span className="nav-user-text">
                  <small>Hello,</small>
                  <strong>{user.name.split(' ')[0]}</strong>
                </span>
              </Link>
              <button type="button" className="icon-btn" onClick={handleLogout} aria-label="Log out" title="Log out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="nav-toggle"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {open && (
        <div className="mobile-panel" id="mobile-menu">
          <div className="container">
            <nav className="mobile-links" aria-label="Mobile navigation">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `mobile-link ${isActive ? 'is-active' : ''}`}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
            <div className="mobile-actions">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn btn-outline btn-block">
                    <LayoutDashboard size={17} /> My Dashboard
                  </Link>
                  <button type="button" className="btn btn-ghost btn-block" onClick={handleLogout}>
                    <LogOut size={17} /> Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-outline btn-block">
                    Log in
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-block">
                    Create account
                  </Link>
                </>
              )}
              <Link to="/favourites" className="mobile-fav-link">
                <Heart size={16} /> Your saved places and businesses
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

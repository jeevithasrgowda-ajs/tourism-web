import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PageLoader } from './SkeletonCards.jsx';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader label="Checking your session…" />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return children;
}

export function AdminProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <PageLoader label="Opening the admin dashboard…" />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}

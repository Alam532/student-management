import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthErrorStatus, LoadingStatus } from '../components/RouteStatus.jsx';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading, error, refreshUser } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingStatus />;
  if (error) return <AuthErrorStatus message={error} onRetry={refreshUser} />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

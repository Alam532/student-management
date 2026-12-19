import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { AuthErrorStatus, LoadingStatus } from '../components/RouteStatus.jsx';

export default function PublicOnlyRoute() {
  const { user, loading, error, refreshUser } = useAuth();

  if (loading) return <LoadingStatus />;
  if (error) return <AuthErrorStatus message={error} onRetry={refreshUser} />;
  if (user) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}

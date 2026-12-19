import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthPage from '../pages/AuthPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import StudentDetailsPage from '../pages/StudentDetailsPage.jsx';
import StudentFormPage from '../pages/StudentFormPage.jsx';
import StudentsPage from '../pages/StudentsPage.jsx';
import RouteSetupPage from '../pages/RouteSetupPage.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicOnlyRoute from './PublicOnlyRoute.jsx';

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

function NotFoundPage() {
  return (
    <RouteSetupPage
      description="The page you requested does not exist. Use the navigation below to continue."
      links={[
        { label: 'Go to home', to: '/' },
        { label: 'Open dashboard', to: '/dashboard' }
      ]}
      title="Page not found"
    />
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/students/new" element={<StudentFormPage mode="create" />} />
          <Route path="/students/:id/edit" element={<StudentFormPage mode="edit" />} />
        </Route>
        <Route path="/students/:id" element={<StudentDetailsPage />} />
      </Route>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

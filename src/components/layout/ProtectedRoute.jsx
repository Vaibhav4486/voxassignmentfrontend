import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Forbidden from '../../pages/Forbidden';

// No token -> /login.  Wrong role -> 403 screen with a way back.
export default function ProtectedRoute({ roles }) {
  const { user, isAuthed } = useAuth();
  const location = useLocation();

  if (!isAuthed) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Forbidden />;
  return <Outlet />;
}

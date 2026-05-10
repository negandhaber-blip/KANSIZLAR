import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireAdmin, requireMarshal }) => {
  const { isAuthenticated, isAdmin, isMarshal, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/giris" state={{ from: { pathname: location.pathname } }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (requireMarshal && !isMarshal) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;

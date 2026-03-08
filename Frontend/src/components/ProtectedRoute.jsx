import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Not logged in - redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Logged in as admin - redirect to admin dashboard
  if (user.role === 'admin') {
    return <Navigate to="/admin-dashboard" replace />;
  }

  // Regular user - allow access
  return children;
};

export default ProtectedRoute;

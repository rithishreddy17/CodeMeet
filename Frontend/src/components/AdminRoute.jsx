import { Navigate } from 'react-router-dom';

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Not logged in - redirect to admin login
  if (!token) {
    return <Navigate to="/admin-login" replace />;
  }

  // Logged in as regular user - redirect to user dashboard
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // Admin - allow access
  return children;
};

export default AdminRoute;

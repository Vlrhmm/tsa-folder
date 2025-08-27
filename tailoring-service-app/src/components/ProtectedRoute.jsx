import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredUserType }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  // If user is not logged in, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If route requires specific user type and user doesn't match, redirect appropriately
  if (requiredUserType && currentUser.userType !== requiredUserType) {
    if (currentUser.userType === 'tailor') {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/browse" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
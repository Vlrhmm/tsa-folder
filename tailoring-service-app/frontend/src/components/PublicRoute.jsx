import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PublicRoute = ({ children }) => {
  const { currentUser } = useAuth();

  // If user is logged in, redirect to their appropriate dashboard
  if (currentUser) {
    if (currentUser.userType === 'tailor') {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/browse" replace />;
    }
  }

  return children;
};

export default PublicRoute;
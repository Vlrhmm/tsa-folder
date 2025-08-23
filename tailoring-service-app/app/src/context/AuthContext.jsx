import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockAuthService } from '../data/mockAuth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already logged in
    const user = mockAuthService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const user = await mockAuthService.login(email, password);
      setCurrentUser(user);
      mockAuthService.setCurrentUser(user);
      
      // Navigate based on user type
      if (user.userType === 'tailor') {
        navigate('/dashboard');
      } else {
        navigate('/browse');
      }
      
      return user;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const user = await mockAuthService.register(userData);
      setCurrentUser(user);
      mockAuthService.setCurrentUser(user);
      
      // Navigate based on user type
      if (user.userType === 'tailor') {
        navigate('/dashboard');
      } else {
        navigate('/browse');
      }
      
      return user;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await mockAuthService.logout();
      setCurrentUser(null);
      mockAuthService.setCurrentUser(null);
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value = {
    currentUser,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
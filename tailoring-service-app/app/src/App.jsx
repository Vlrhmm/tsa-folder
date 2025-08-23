import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import TailorDashboard from './components/TailorDashboard';
import BrowseTailors from './components/BrowseTailors';
import CustomerOrders from './components/CustomerOrders';
import ContactTailorModal from './components/ContactTailorModal';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import { 
  tailorData, 
  tailors, 
  orders, 
  tailorNavItems, 
  customerNavItems 
} from './data/sampleData';
import { useAuth } from './context/AuthContext';

// Main Dashboard Layout Component
const DashboardLayout = () => {
  const [activeSection, setActiveSection] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTailor, setSelectedTailor] = useState(null);
  const { currentUser } = useAuth();

  // Set default active section based on user type
  useEffect(() => {
    if (currentUser?.userType === 'tailor') {
      setActiveSection('dashboard');
    } else {
      setActiveSection('browse');
    }
  }, [currentUser]);

  const navItems = currentUser?.userType === 'tailor' ? tailorNavItems : customerNavItems;

  const renderContent = () => {
    if (currentUser?.userType === 'tailor') {
      switch (activeSection) {
        case 'dashboard':
          return <TailorDashboard tailorData={tailorData} orders={orders} />;
        case 'customers':
          return <div className="p-4">Customers Management (Coming Soon)</div>;
        case 'orders':
          return <div className="p-4">Orders Management (Coming Soon)</div>;
        case 'suppliers':
          return <div className="p-4">Suppliers Management (Coming Soon)</div>;
        case 'website':
          return <div className="p-4">Website Settings (Coming Soon)</div>;
        case 'settings':
          return <div className="p-4">Settings (Coming Soon)</div>;
        default:
          return <TailorDashboard tailorData={tailorData} orders={orders} />;
      }
    } else {
      switch (activeSection) {
        case 'browse':
          return <BrowseTailors tailors={tailors} setSelectedTailor={setSelectedTailor} />;
        case 'orders':
          return <CustomerOrders />;
        case 'profile':
          return <div className="p-4">Profile Settings (Coming Soon)</div>;
        case 'settings':
          return <div className="p-4">Settings (Coming Soon)</div>;
        default:
          return <BrowseTailors tailors={tailors} setSelectedTailor={setSelectedTailor} />;
      }
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" 
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <Sidebar 
        navItems={navItems}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-4 py-8">
            {renderContent()}
          </div>
        </main>
      </div>

      <ContactTailorModal 
        selectedTailor={selectedTailor}
        setSelectedTailor={setSelectedTailor}
      />
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/register" element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } />
          <Route path="/forgot-password" element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          } />

          {/* Protected Routes for Tailors */}
          <Route path="/dashboard" element={
            <ProtectedRoute requiredUserType="tailor">
              <DashboardLayout />
            </ProtectedRoute>
          } />

          {/* Protected Routes for Customers */}
          <Route path="/browse" element={
            <ProtectedRoute requiredUserType="customer">
              <DashboardLayout />
            </ProtectedRoute>
          } />

          {/* Default redirect based on auth status */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
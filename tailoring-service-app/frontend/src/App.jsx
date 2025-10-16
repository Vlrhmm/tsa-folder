import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Header from './partials/layout/Header';
import Sidebar from './partials/layout/Sidebar';
import DashboardPage from './pages/tailor/DashboardPage';
import OrdersManagementPage from './pages/tailor/OrdersManagementPage';
import CustomersPage from './pages/tailor/CustomersPage';
import SuppliersPage from './pages/tailor/SuppliersPage';
import ProfileSettingsPage from './pages/tailor/ProfileSettingsPage';
import ReviewsManagementPage from './pages/tailor/ReviewsManagementPage';
import BrowseTailorsPage from './pages/customer/BrowseTailorsPage';
import CustomizationsPage from './pages/customer/CustomizationsPage';
import TailorProfilePage from './pages/customer/TailorProfilePage';
import MyReviewsPage from './pages/customer/MyReviewsPage';
import CustomerOrders from './components/CustomerOrders';
import ContactTailorModal from './components/ContactTailorModal';
import LoginPage from './pages/auth/LoginPage';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import CreateCustomization from './components/CreateCustomization';
import {
  tailorData,
  orders,
  tailorNavItems,
  customerNavItems
} from './data/sampleData';
import { useAuth } from './context/AuthContext';
import { customizationService, transformFrontendCustomization } from './services/api';

// Main Dashboard Layout Component
const DashboardLayout = () => {
  const [activeSection, setActiveSection] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTailor, setSelectedTailor] = useState(null);
  // Removed customizationsData state - now fetched directly in CustomizationsPage
  const [customizationView, setCustomizationView] = useState('list'); // 'list' or 'create' or 'edit'
  const [editingCustomization, setEditingCustomization] = useState(null);
  const { currentUser } = useAuth();

  // Set default active section based on user type
  useEffect(() => {
    if (currentUser?.userType === 'tailor') {
      setActiveSection('dashboard');
    } else {
      setActiveSection('browse');
    }
  }, [currentUser]);

  // Reset customization view when navigating away from customizations
  useEffect(() => {
    if (activeSection !== 'customizations') {
      setCustomizationView('list');
      setEditingCustomization(null);
    }
  }, [activeSection]);

  const navItems = currentUser?.userType === 'tailor' ? tailorNavItems : customerNavItems;

  // Customization handlers
  const handleCreateNewCustomization = () => {
    setCustomizationView('create');
    setEditingCustomization(null);
  };

  const handleEditCustomization = (customization) => {
    setCustomizationView('edit');
    setEditingCustomization(customization);
  };

  const handleViewCustomization = (customization) => {
    setCustomizationView('edit');
    setEditingCustomization(customization);
  };

  const handleDeleteCustomization = async (customizationId) => {
    // Delete is now handled directly in CustomizationsPage
    // This handler is kept for compatibility but may not be used
  };

  const handleSaveCustomization = async (customizationData) => {
    try {
      const transformedData = transformFrontendCustomization(customizationData);
      
      if (editingCustomization) {
        // Update existing customization
        await customizationService.updateCustomization(editingCustomization.id, transformedData);
      } else {
        // Create new customization
        await customizationService.createCustomization(transformedData);
      }
      
      // Navigate back to list view
      setCustomizationView('list');
      setEditingCustomization(null);
      
    } catch (error) {
      // Let the CreateCustomization component handle the error display
      throw error;
    }
  };

  const handleBackToCustomizations = () => {
    setCustomizationView('list');
    setEditingCustomization(null);
  };

  const renderContent = () => {
    if (currentUser?.userType === 'tailor') {
      switch (activeSection) {
        case 'dashboard':
          return <DashboardPage tailorData={tailorData} orders={orders} setActiveSection={setActiveSection} />;
        case 'customers':
          return <CustomersPage />;
        case 'orders':
          return <OrdersManagementPage />;
        case 'reviews':
          return <ReviewsManagementPage />;
        case 'suppliers':
          return <SuppliersPage />;
        case 'website':
          return <div className="p-4">Website Settings (Coming Soon)</div>;
        case 'settings':
          return <ProfileSettingsPage />;
        default:
          return <DashboardPage tailorData={tailorData} orders={orders} setActiveSection={setActiveSection} />;
      }
    } else {
      switch (activeSection) {
        case 'browse':
          return <BrowseTailorsPage setSelectedTailor={setSelectedTailor} />;
        case 'customizations':
          if (customizationView === 'create' || customizationView === 'edit') {
            return (
              <CreateCustomization
                onBack={handleBackToCustomizations}
                onSave={handleSaveCustomization}
                existingCustomization={editingCustomization}
              />
            );
          }
          return (
            <CustomizationsPage
              onCreateNew={handleCreateNewCustomization}
              onEdit={handleEditCustomization}
              onView={handleViewCustomization}
              onDelete={handleDeleteCustomization}
            />
          );
        case 'orders':
          return <CustomerOrders />;
        case 'reviews':
          return <MyReviewsPage />;
        case 'profile':
          return <div className="p-4">Profile Settings (Coming Soon)</div>;
        case 'settings':
          return <div className="p-4">Settings (Coming Soon)</div>;
        default:
          return <BrowseTailorsPage setSelectedTailor={setSelectedTailor} />;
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
              <LoginPage />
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

          {/* Tailor Profile Page */}
          <Route path="/tailor/:tailorId" element={
            <ProtectedRoute requiredUserType="customer">
              <TailorProfilePage />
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
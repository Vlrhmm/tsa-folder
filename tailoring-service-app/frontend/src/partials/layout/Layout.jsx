import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Header from './Header';
import Sidebar from './Sidebar';
import ContactTailorModal from '../../components/ContactTailorModal';
import { tailorNavItems, customerNavItems } from '../../data/sampleData';

const Layout = ({ children, activeSection, setActiveSection }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTailor, setSelectedTailor] = useState(null);
  const { currentUser } = useAuth();

  const navItems = currentUser?.userType === 'tailor' ? tailorNavItems : customerNavItems;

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
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-4 py-8">
            {children}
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

export default Layout;
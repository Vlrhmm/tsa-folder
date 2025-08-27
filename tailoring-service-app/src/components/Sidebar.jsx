import { X } from 'lucide-react';

const Sidebar = ({ navItems, activeSection, setActiveSection, sidebarOpen, setSidebarOpen }) => (
  <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
    <div className="flex items-center justify-between p-4 border-b lg:hidden">
      <span className="text-lg font-semibold">Menu</span>
      <button onClick={() => setSidebarOpen(false)}>
        <X className="h-6 w-6" />
      </button>
    </div>
    
    <nav className="mt-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => {
              setActiveSection(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center px-4 py-3 text-left hover:bg-blue-50 hover:text-blue-600 transition-colors ${
              activeSection === item.id ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : 'text-gray-700'
            }`}
          >
            <Icon className="h-5 w-5 mr-3" />
            {item.label}
          </button>
        );
      })}
    </nav>
  </aside>
);

export default Sidebar;
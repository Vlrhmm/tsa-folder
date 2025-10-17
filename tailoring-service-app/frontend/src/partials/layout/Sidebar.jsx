import { X } from 'lucide-react';

const Sidebar = ({ navItems, activeSection, setActiveSection, sidebarOpen, setSidebarOpen }) => (
  <aside className={`fixed inset-y-0 left-0 z-50 w-72 sm:w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
    <div className="flex items-center justify-between p-4 border-b lg:hidden">
      <span className="text-lg font-semibold">Menu</span>
      <button
        onClick={() => setSidebarOpen(false)}
        className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 hover:bg-gray-100 active:bg-gray-200 rounded-md touch-manipulation"
        aria-label="Close menu"
      >
        <X className="h-6 w-6" />
      </button>
    </div>

    <nav className="mt-2 pb-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => {
              setActiveSection(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center min-h-[52px] px-5 py-3.5 text-left hover:bg-blue-50 hover:text-blue-600 active:bg-blue-100 transition-colors touch-manipulation ${
              activeSection === item.id ? 'bg-blue-50 text-blue-600 border-r-4 border-blue-600 font-medium' : 'text-gray-700'
            }`}
          >
            <Icon className="h-5 w-5 mr-4 flex-shrink-0" />
            <span className="text-base">{item.label}</span>
          </button>
        );
      })}
    </nav>
  </aside>
);

export default Sidebar;
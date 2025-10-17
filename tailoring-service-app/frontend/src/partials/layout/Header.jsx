import { Menu, Bell, Scissors, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ sidebarOpen, setSidebarOpen }) => {
  const { currentUser, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-gray-300">
      <div className="flex items-center justify-between px-3 sm:px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md hover:bg-gray-100 active:bg-gray-200 lg:hidden touch-manipulation"
            aria-label="Toggle menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex items-center">
            <Scissors className="h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
            <span className="ml-2 text-lg sm:text-xl font-bold text-gray-900 hidden xs:inline">TailorConnect</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 rounded-md touch-manipulation"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5 sm:h-6 sm:w-6" />
            <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>

          <div className="hidden sm:flex items-center gap-3">
            <span className="text-sm text-gray-600 max-w-[120px] truncate">
              Welcome, {currentUser?.name}
            </span>
            <span className="px-2.5 py-1 bg-blue-100 text-blue-800 text-xs rounded-full whitespace-nowrap">
              {currentUser?.userType}
            </span>
          </div>

          <button
            onClick={logout}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 rounded-md touch-manipulation"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
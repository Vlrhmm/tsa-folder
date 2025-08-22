
import React, { useState } from 'react';
import { User, Scissors, Menu, X, Bell, DollarSign, TrendingUp, Calendar, Phone, Mail, MapPin, Star, Search, Filter, Plus, Edit, Trash2, Eye, Settings, Users, Package, Globe, FileText } from 'lucide-react';

const TailoringApp = () => {
  const [userType, setUserType] = useState('customer');
  const [activeSection, setActiveSection] = useState('browse');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTailor, setSelectedTailor] = useState(null);

  // Sample data
  const tailorData = {
    profile: {
      name: "John's Custom Tailoring",
      email: "john@customtailoring.com",
      phone: "+1234567890",
      address: "123 Fashion Street, City",
      website: "www.johntailoring.com"
    },
    stats: {
      totalRevenue: 15420,
      totalExpenses: 8230,
      profit: 7190,
      activeOrders: 12,
      completedOrders: 145
    },
    notifications: [
      { id: 1, message: "Order #1234 due tomorrow", type: "urgent", date: "2025-08-18" },
      { id: 2, message: "New customer inquiry", type: "info", date: "2025-08-17" },
      { id: 3, message: "Fabric order delivered", type: "success", date: "2025-08-17" }
    ]
  };

  const tailors = [
    {
      id: 1,
      name: "John's Custom Tailoring",
      rating: 4.8,
      reviews: 127,
      specialties: ["Suits", "Formal Wear", "Alterations"],
      price: "$$",
      location: "Downtown",
      experience: "15 years",
      phone: "+1234567890"
    },
    {
      id: 2,
      name: "Maria's Fashion Studio",
      rating: 4.9,
      reviews: 203,
      specialties: ["Wedding Dresses", "Evening Gowns", "Custom Designs"],
      price: "$$$",
      location: "Fashion District",
      experience: "12 years",
      phone: "+1234567891"
    },
    {
      id: 3,
      name: "Classic Menswear",
      rating: 4.7,
      reviews: 89,
      specialties: ["Men's Suits", "Business Attire", "Casual Wear"],
      price: "$$",
      location: "Business Center",
      experience: "20 years",
      phone: "+1234567892"
    }
  ];

  const customers = [
    {
      id: 1,
      name: "Alice Johnson",
      email: "alice@email.com",
      phone: "+1234567890",
      measurements: { chest: "36", waist: "28", hips: "38", height: "5'6\"" },
      orders: 3,
      totalSpent: 850
    },
    {
      id: 2,
      name: "Bob Smith",
      email: "bob@email.com",
      phone: "+1234567891",
      measurements: { chest: "42", waist: "34", shoulders: "18", height: "6'0\"" },
      orders: 2,
      totalSpent: 1200
    }
  ];

  const orders = [
    {
      id: 1,
      customerName: "Alice Johnson",
      item: "Evening Dress",
      status: "In Progress",
      dueDate: "2025-08-25",
      price: 450,
      priority: "high"
    },
    {
      id: 2,
      customerName: "Bob Smith",
      item: "Business Suit",
      status: "Measuring",
      dueDate: "2025-08-30",
      price: 750,
      priority: "medium"
    }
  ];

  const suppliers = [
    {
      id: 1,
      name: "Premium Fabrics Inc.",
      contact: "supplier1@fabrics.com",
      phone: "+1234567893",
      specialty: "Silk, Wool, Cotton",
      rating: 4.5
    },
    {
      id: 2,
      name: "Button & Thread Co.",
      contact: "info@buttonthread.com",
      phone: "+1234567894",
      specialty: "Buttons, Zippers, Thread",
      rating: 4.7
    }
  ];

  // Navigation items for different user types
  const tailorNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'orders', label: 'Orders', icon: FileText },
    { id: 'suppliers', label: 'Suppliers', icon: Package },
    { id: 'website', label: 'Website', icon: Globe },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const customerNavItems = [
    { id: 'browse', label: 'Browse Tailors', icon: Search },
    { id: 'orders', label: 'My Orders', icon: FileText },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const navItems = userType === 'tailor' ? tailorNavItems : customerNavItems;

  // Header Component
  const Header = () => (
    <header className="bg-white shadow-sm border-b">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-md hover:bg-gray-100 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex items-center ml-2 lg:ml-0">
            {/* <Scissors className="h-8 w-8 text-blue-600" /> */}
             <img src="/logo1.png" className="w-15 h-10" alt="Dress" />
            {/* <span className="ml-2 text-xl font-bold text-gray-900">TailorConnect</span> */}
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="relative p-2 text-gray-600 hover:text-gray-900">
            <Bell className="h-6 w-6" />
            <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
          </button>
          
          <div className="flex items-center space-x-2">
            <select
              value={userType}
              onChange={(e) => {
                setUserType(e.target.value);
                setActiveSection(e.target.value === 'tailor' ? 'dashboard' : 'browse');
              }}
              className="px-3 py-1 border rounded-md text-sm"
            >
              <option value="customer">Customer</option>
              <option value="tailor">Tailor</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );

  // Sidebar Component
  const Sidebar = () => (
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

  // Tailor Dashboard Component
  const TailorDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Welcome back, {tailorData.profile.name}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-md">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-semibold text-gray-900">${tailorData.stats.totalRevenue}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-md">
              <TrendingUp className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Expenses</p>
              <p className="text-2xl font-semibold text-gray-900">${tailorData.stats.totalExpenses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-md">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Profit</p>
              <p className="text-2xl font-semibold text-gray-900">${tailorData.stats.profit}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-md">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Orders</p>
              <p className="text-2xl font-semibold text-gray-900">{tailorData.stats.activeOrders}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Notifications</h3>
            <Bell className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {tailorData.notifications.map((notification) => (
              <div key={notification.id} className={`p-3 rounded-md border-l-4 ${
                notification.type === 'urgent' ? 'border-red-500 bg-red-50' :
                notification.type === 'success' ? 'border-green-500 bg-green-50' :
                'border-blue-500 bg-blue-50'
              }`}>
                <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                <p className="text-xs text-gray-500 mt-1">{notification.date}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Due Dates</h3>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {orders.filter(order => order.status !== 'Completed').map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <p className="text-sm font-medium text-gray-900">{order.item}</p>
                  <p className="text-xs text-gray-500">{order.customerName}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${order.priority === 'high' ? 'text-red-600' : 'text-gray-900'}`}>
                    {order.dueDate}
                  </p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    order.priority === 'high' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {order.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // Customer Browse Tailors Component
  const BrowseTailors = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Find a Tailor</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Search className="h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search tailors..."
              className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="p-2 border rounded-md hover:bg-gray-50">
            <Filter className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tailors.map((tailor) => (
          <div key={tailor.id} className="bg-white rounded-lg shadow-sm border overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-48 bg-gray-200 relative flex items-center justify-center">
              <Scissors className="h-12 w-12 text-gray-400" />
            </div>
            
            <div className="p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{tailor.name}</h3>
                <span className="text-sm text-gray-600">{tailor.price}</span>
              </div>
              
              <div className="flex items-center mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < Math.floor(tailor.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <span className="ml-2 text-sm text-gray-600">
                  {tailor.rating} ({tailor.reviews} reviews)
                </span>
              </div>
              
              <div className="flex items-center text-sm text-gray-600 mb-3">
                <MapPin className="h-4 w-4 mr-1" />
                {tailor.location}
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Specialties:</p>
                <div className="flex flex-wrap gap-1">
                  {tailor.specialties.map((specialty, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button 
                  onClick={() => setSelectedTailor(tailor)}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700"
                >
                  Contact
                </button>
                <button className="px-4 py-2 border rounded-md text-sm hover:bg-gray-50">
                  View Profile
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Customer Orders Component
  const CustomerOrders = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
          New Order Request
        </button>
      </div>

      <div className="space-y-4">
        {[
          {
            id: 1,
            tailor: "John's Custom Tailoring",
            item: "Business Suit",
            status: "In Progress",
            orderDate: "2025-08-10",
            dueDate: "2025-08-30",
            price: 750
          },
          {
            id: 2,
            tailor: "Maria's Fashion Studio",
            item: "Evening Dress",
            status: "Completed",
            orderDate: "2025-07-15",
            dueDate: "2025-08-01",
            price: 450
          }
        ].map((order) => (
          <div key={order.id} className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 bg-gray-200 rounded-md flex items-center justify-center">
                  <Scissors className="h-6 w-6 text-gray-400" />
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{order.item}</h3>
                  <p className="text-sm text-gray-600">{order.tailor}</p>
                  <p className="text-sm text-gray-500">Ordered: {order.orderDate}</p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="flex items-center space-x-4">
                  <div>
                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                      order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      order.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {order.status}
                    </span>
                    <p className="text-sm text-gray-600 mt-1">Due: {order.dueDate}</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">${order.price}</p>
                    <div className="flex space-x-2 mt-2">
                      <button className="text-blue-600 hover:text-blue-800 text-sm">
                        View Details
                      </button>
                      {order.status !== 'Completed' && (
                        <button className="text-gray-600 hover:text-gray-800 text-sm">
                          Message Tailor
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // Contact Tailor Modal
  const ContactTailorModal = () => {
    if (!selectedTailor) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Contact {selectedTailor.name}</h2>
              <button 
                onClick={() => setSelectedTailor(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
                <select className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>Select service type</option>
                  <option>Custom Suit</option>
                  <option>Dress/Gown</option>
                  <option>Alterations</option>
                  <option>Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                <textarea 
                  rows={4}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe your requirements..."
                ></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Contact Method</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="radio" name="contact" className="mr-2" />
                    <Phone className="h-4 w-4 mr-2" />
                    Phone: {selectedTailor.phone}
                  </label>
                  <label className="flex items-center">
                    <input type="radio" name="contact" className="mr-2" />
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </label>
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button 
                  onClick={() => setSelectedTailor(null)}
                  className="flex-1 px-4 py-2 border rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    alert('Contact request sent!');
                    setSelectedTailor(null);
                  }}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Send Request
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Main content renderer
  const renderContent = () => {
    if (userType === 'tailor') {
      switch (activeSection) {
        case 'dashboard':
          return <TailorDashboard />;
        default:
          return <TailorDashboard />;
      }
    } else {
      switch (activeSection) {
        case 'browse':
          return <BrowseTailors />;
        case 'orders':
          return <CustomerOrders />;
        default:
          return <BrowseTailors />;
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

      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
          <div className="container mx-auto px-4 py-8">
            {renderContent()}
          </div>
        </main>
      </div>

      <ContactTailorModal />
    </div>
  );
};

export default TailoringApp;
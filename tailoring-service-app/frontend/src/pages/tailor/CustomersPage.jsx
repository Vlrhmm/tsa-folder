import { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, Package, Search, FileText, X, Clock, DollarSign } from 'lucide-react';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import Button from '../../partials/ui/Button';
import { customerService } from '../../services/api';

const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [customerNotes, setCustomerNotes] = useState('');
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesSaving, setSavesSaving] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'orders', 'notes'
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Fetch customers on component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  // Fetch customers with optional search
  const fetchCustomers = async (search = '') => {
    try {
      setLoading(true);
      setError(null);

      const filters = search ? { search } : {};
      const response = await customerService.getCustomers(filters);
      // Backend returns { customers: [...], total: 0 }
      const customersData = response.customers || response.data?.customers || response.data || response;
      setCustomers(Array.isArray(customersData) ? customersData : []);
    } catch (err) {
      setError('Failed to load customers. Please try again.');
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    fetchCustomers(searchQuery);
  };

  // Open customer details modal
  const openCustomerDetails = async (customer) => {
    setSelectedCustomer(customer);
    setDetailsModalOpen(true);
    setActiveTab('profile');

    // Fetch full customer details
    try {
      const response = await customerService.getCustomer(customer.id);
      // Backend returns { customer: {...}, statistics: {...}, notes: {...} }
      const details = response.customer || response.data?.customer || response.data || response;
      const stats = response.statistics || response.data?.statistics || {};
      // Merge customer details with statistics for frontend display
      setCustomerDetails({
        ...details,
        ...stats,
        created_at: details.created_at || customer.created_at,
        last_order_date: customer.last_order_date
      });
    } catch (err) {
      console.error('Error fetching customer details:', err);
    }
  };

  // Close customer details modal
  const closeCustomerDetails = () => {
    setDetailsModalOpen(false);
    setSelectedCustomer(null);
    setCustomerDetails(null);
    setCustomerOrders([]);
    setCustomerNotes('');
  };

  // Fetch customer orders
  const fetchCustomerOrders = async (customerId) => {
    try {
      setOrdersLoading(true);
      const response = await customerService.getCustomerOrders(customerId);
      // Backend returns { orders: [...], total: 0 }
      const ordersData = response.orders || response.data?.orders || response.data || response;
      setCustomerOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (err) {
      console.error('Error fetching customer orders:', err);
      setCustomerOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch customer notes
  const fetchCustomerNotes = async (customerId) => {
    try {
      setNotesLoading(true);
      const response = await customerService.getCustomerNotes(customerId);
      setCustomerNotes(response.data?.notes || response.notes || '');
    } catch (err) {
      console.error('Error fetching customer notes:', err);
      setCustomerNotes('');
    } finally {
      setNotesLoading(false);
    }
  };

  // Save customer notes
  const saveCustomerNotes = async () => {
    if (!selectedCustomer) return;

    try {
      setSavesSaving(true);
      await customerService.updateCustomerNotes(selectedCustomer.id, customerNotes);
      alert('Notes saved successfully!');
    } catch (err) {
      console.error('Error saving customer notes:', err);
      alert('Failed to save notes. Please try again.');
    } finally {
      setSavesSaving(false);
    }
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);

    // Lazy load data when switching tabs
    if (tab === 'orders' && customerOrders.length === 0 && selectedCustomer) {
      fetchCustomerOrders(selectedCustomer.id);
    } else if (tab === 'notes' && !customerNotes && selectedCustomer) {
      fetchCustomerNotes(selectedCustomer.id);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'accepted':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get display status
  const getDisplayStatus = (status) => {
    const statusMap = {
      'pending': 'Pending',
      'accepted': 'Awaiting Approval',
      'in_progress': 'In Progress',
      'completed': 'Completed',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
  };

  // Filter customers by search query
  const filteredCustomers = customers.filter(customer => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      customer.name?.toLowerCase().includes(query) ||
      customer.email?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-gray-600 mt-1">View and manage your customers</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2 w-full lg:w-96">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <Button type="submit" size="sm">
            Search
          </Button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchCustomers();
            }}
            className="text-red-700 hover:text-red-800 font-medium mt-2"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
          <span className="ml-3 text-gray-600">Loading customers...</span>
        </div>
      ) : (
        <>
          {/* Customers Count */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <p className="text-sm text-gray-600">
              Showing <span className="font-semibold text-gray-900">{filteredCustomers.length}</span> customer{filteredCustomers.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Customers List */}
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <User className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery
                  ? "No customers match your search criteria."
                  : "You don't have any customers yet."}
              </p>
              {searchQuery && (
                <Button
                  onClick={() => {
                    setSearchQuery('');
                    fetchCustomers();
                  }}
                  variant="secondary"
                >
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer"
                  onClick={() => openCustomerDetails(customer)}
                >
                  {/* Customer Avatar */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
                        <p className="text-sm text-gray-500">Customer</p>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="truncate">{customer.email}</span>
                    </div>
                    {customer.phone && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                  </div>

                  {/* Customer Stats */}
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200">
                    <div>
                      <p className="text-xs text-gray-500">Total Orders</p>
                      <p className="text-lg font-semibold text-gray-900">{customer.total_orders || 0}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Completed</p>
                      <p className="text-lg font-semibold text-green-600">{customer.completed_orders || 0}</p>
                    </div>
                  </div>

                  {/* View Details Link */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Customer Details Modal */}
      {detailsModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedCustomer.name}</h2>
                  <p className="text-sm text-gray-500">{selectedCustomer.email}</p>
                </div>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={closeCustomerDetails}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 px-6">
              {[
                { key: 'profile', label: 'Profile', icon: User },
                { key: 'orders', label: 'Orders', icon: Package },
                { key: 'notes', label: 'Notes', icon: FileText }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors duration-200 ${
                    activeTab === tab.key
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {/* Customer Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Email</p>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-500" />
                        <p className="font-medium text-gray-900">{customerDetails?.email || selectedCustomer.email}</p>
                      </div>
                    </div>
                    {customerDetails?.phone && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">Phone</p>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-500" />
                          <p className="font-medium text-gray-900">{customerDetails.phone}</p>
                        </div>
                      </div>
                    )}
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Customer Since</p>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <p className="font-medium text-gray-900">{formatDate(customerDetails?.created_at || selectedCustomer.created_at)}</p>
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600 mb-2">Last Order</p>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <p className="font-medium text-gray-900">{formatDate(customerDetails?.last_order_date || selectedCustomer.last_order_date)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Order Statistics */}
                  <div className="border rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{customerDetails?.total_orders || selectedCustomer.total_orders || 0}</p>
                        <p className="text-xs text-gray-600 mt-1">Total Orders</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{customerDetails?.completed_orders || selectedCustomer.completed_orders || 0}</p>
                        <p className="text-xs text-gray-600 mt-1">Completed</p>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded-lg">
                        <p className="text-2xl font-bold text-yellow-600">{customerDetails?.pending_orders || selectedCustomer.pending_orders || 0}</p>
                        <p className="text-xs text-gray-600 mt-1">Pending</p>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">${parseFloat(customerDetails?.total_revenue || selectedCustomer.total_revenue || 0).toFixed(2)}</p>
                        <p className="text-xs text-gray-600 mt-1">Total Revenue</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {ordersLoading ? (
                    <div className="flex justify-center items-center py-12">
                      <LoadingSpinner />
                      <span className="ml-3 text-gray-600">Loading orders...</span>
                    </div>
                  ) : customerOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-600">No orders found for this customer.</p>
                    </div>
                  ) : (
                    customerOrders.map((order) => (
                      <div key={order.id} className="border rounded-lg p-4 hover:shadow-sm transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{order.customization?.name || 'Order #' + order.id}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {order.customization?.outfit_type ? `${order.customization.outfit_type} • ` : ''}
                              {formatDate(order.created_at)}
                            </p>
                          </div>
                          <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                            {getDisplayStatus(order.status)}
                          </span>
                        </div>

                        {(order.quoted_price || order.agreed_price) && (
                          <div className="flex items-center gap-2 mt-2">
                            <DollarSign className="h-4 w-4 text-gray-500" />
                            <p className="text-sm font-medium text-gray-900">
                              ${parseFloat(order.agreed_price || order.quoted_price).toFixed(2)}
                            </p>
                          </div>
                        )}

                        {order.due_date && (
                          <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span>Due: {formatDate(order.due_date)}</span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Notes Tab */}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  {notesLoading ? (
                    <div className="flex justify-center items-center py-12">
                      <LoadingSpinner />
                      <span className="ml-3 text-gray-600">Loading notes...</span>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Customer Notes & Preferences
                        </label>
                        <textarea
                          value={customerNotes}
                          onChange={(e) => setCustomerNotes(e.target.value)}
                          rows={12}
                          placeholder="Add notes about customer preferences, measurements, favorite styles, special requirements, etc..."
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button
                          onClick={saveCustomerNotes}
                          disabled={notesSaving}
                        >
                          {notesSaving ? 'Saving...' : 'Save Notes'}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 sticky bottom-0 bg-white">
              <Button
                variant="secondary"
                onClick={closeCustomerDetails}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersPage;

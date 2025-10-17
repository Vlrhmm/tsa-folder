import { useState, useEffect } from 'react';
import { Scissors, DollarSign, Calendar, Check, X, Clock, Package, User, Ruler, Palette } from 'lucide-react';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import Button from '../../partials/ui/Button';
import { orderService } from '../../services/api';

const OrdersManagementPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [actionType, setActionType] = useState(null); // 'accept', 'reject', 'complete'
  const [quotedPrice, setQuotedPrice] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch orders on component mount
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await orderService.getOrders();
      // Handle paginated response
      const ordersData = response.data || response;
      setOrders(ordersData);
    } catch (err) {
      setError('Failed to load orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Open action modal
  const openActionModal = (order, type) => {
    setSelectedOrder(order);
    setActionType(type);
    setActionModalOpen(true);

    // Pre-fill with existing data if available
    if (type === 'accept') {
      setQuotedPrice(order.quoted_price || '');
      setDueDate(order.due_date || '');
      setNotes(order.notes || '');
    } else {
      setQuotedPrice('');
      setDueDate('');
      setNotes('');
    }
  };

  // Close action modal
  const closeActionModal = () => {
    setActionModalOpen(false);
    setSelectedOrder(null);
    setActionType(null);
    setQuotedPrice('');
    setDueDate('');
    setNotes('');
  };

  // Open details modal
  const openDetailsModal = (order) => {
    setSelectedOrder(order);
    setDetailsModalOpen(true);
  };

  // Close details modal
  const closeDetailsModal = () => {
    setDetailsModalOpen(false);
    setSelectedOrder(null);
  };

  // Handle accept order
  const handleAcceptOrder = async () => {
    if (!quotedPrice || parseFloat(quotedPrice) <= 0) {
      alert('Please enter a valid quoted price');
      return;
    }

    try {
      setSubmitting(true);
      await orderService.acceptOrder(selectedOrder.id, {
        quotedPrice: parseFloat(quotedPrice),
        dueDate: dueDate || null,
        notes: notes || null
      });

      alert('Order accepted! The customer will be notified to approve the price.');
      closeActionModal();
      fetchOrders();
    } catch (err) {
      setError('Failed to accept order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle reject order
  const handleRejectOrder = async () => {
    try {
      setSubmitting(true);
      await orderService.rejectOrder(selectedOrder.id, notes || 'Order rejected by tailor');

      alert('Order rejected. The customer will be notified.');
      closeActionModal();
      fetchOrders();
    } catch (err) {
      setError('Failed to reject order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle complete order (in_progress → completed)
  const handleCompleteOrder = async () => {
    try {
      setSubmitting(true);
      await orderService.updateOrder(selectedOrder.id, {
        status: 'completed',
        notes: notes || null
      });

      alert('Order marked as completed!');
      closeActionModal();
      fetchOrders();
    } catch (err) {
      setError('Failed to complete order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle action submission
  const handleActionSubmit = () => {
    switch (actionType) {
      case 'accept':
        handleAcceptOrder();
        break;
      case 'reject':
        handleRejectOrder();
        break;
      case 'complete':
        handleCompleteOrder();
        break;
      default:
        break;
    }
  };

  // Get display status
  const getDisplayStatus = (status) => {
    const statusMap = {
      'pending': 'Pending Review',
      'accepted': 'Awaiting Customer Approval',
      'in_progress': 'In Progress',
      'completed': 'Completed',
      'cancelled': 'Cancelled'
    };
    return statusMap[status] || status;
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

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get today's date for date input min
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Filter orders by status
  const filteredOrders = orders.filter(order => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'active') return ['pending', 'accepted', 'in_progress'].includes(order.status);
    return order.status === statusFilter;
  });

  // Get action modal title
  const getActionModalTitle = () => {
    switch (actionType) {
      case 'accept':
        return 'Accept Order & Provide Quote';
      case 'reject':
        return 'Reject Order';
      case 'complete':
        return 'Complete Order';
      default:
        return 'Order Action';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders Management</h1>
          <p className="text-gray-600 mt-1">Manage customer orders and customizations</p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit min-w-full sm:min-w-0">
          {[
            { key: 'all', label: 'All Orders' },
            { key: 'pending', label: 'Pending' },
            { key: 'accepted', label: 'Awaiting Approval' },
            { key: 'active', label: 'Active' },
            { key: 'in_progress', label: 'In Progress' },
            { key: 'completed', label: 'Completed' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`min-h-[44px] px-4 py-2.5 rounded-md text-sm font-medium transition-colors duration-200 whitespace-nowrap touch-manipulation ${
                statusFilter === tab.key
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 active:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchOrders();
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
          <span className="ml-3 text-gray-600">Loading orders...</span>
        </div>
      ) : (
        <>
          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Package className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600 mb-4">
                {statusFilter === 'all'
                  ? "You don't have any orders yet."
                  : `No ${getDisplayStatus(statusFilter).toLowerCase()} orders found.`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
                  <div className="flex flex-col gap-4">
                    {/* Order Info Section */}
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="h-14 w-14 sm:h-16 sm:w-16 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
                        <Scissors className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                          <div className="min-w-0">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                              {order.customization?.name || 'Customization'}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Customer: {order.customer?.name || 'Unknown'}
                            </p>
                          </div>
                          {/* Status Badge - mobile */}
                          <span className={`inline-flex px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-full whitespace-nowrap self-start ${getStatusColor(order.status)}`}>
                            {getDisplayStatus(order.status)}
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:gap-4 gap-1.5 text-sm text-gray-600 mt-2">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <span>Ordered: {formatDate(order.created_at)}</span>
                          </div>
                          {order.due_date && (
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                              <span>Due: {formatDate(order.due_date)}</span>
                            </div>
                          )}
                        </div>

                        {/* Price Display - mobile */}
                        {(order.quoted_price || order.agreed_price) && (
                          <div className="flex items-center gap-1.5 mt-2">
                            <DollarSign className="h-4 w-4 text-gray-500" />
                            <p className="text-lg font-semibold text-gray-900">
                              ${parseFloat(order.quoted_price || order.agreed_price).toFixed(2)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Customization Details */}
                    {order.customization && (
                      <div className="p-3 bg-gray-50 rounded-md text-sm">
                        <p className="text-gray-700">
                          <span className="font-medium">Type:</span> {order.customization.outfit_type || 'N/A'}
                        </p>
                        {order.notes && (
                          <p className="text-gray-600 mt-1 line-clamp-2">
                            <span className="font-medium">Notes:</span> {order.notes}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-gray-100">
                      {/* Pending Orders - Accept/Reject */}
                      {order.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => openActionModal(order, 'accept')}
                            className="min-h-[44px] bg-green-600 hover:bg-green-700 active:bg-green-800 flex items-center justify-center gap-2 touch-manipulation"
                          >
                            <Check className="h-4 w-4" />
                            Accept Order
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openActionModal(order, 'reject')}
                            className="min-h-[44px] border-red-300 text-red-600 hover:bg-red-50 active:bg-red-100 flex items-center justify-center gap-2 touch-manipulation"
                          >
                            <X className="h-4 w-4" />
                            Reject Order
                          </Button>
                        </>
                      )}

                      {/* In Progress Orders - Mark Complete */}
                      {order.status === 'in_progress' && (
                        <Button
                          size="sm"
                          onClick={() => openActionModal(order, 'complete')}
                          className="min-h-[44px] bg-blue-600 hover:bg-blue-700 active:bg-blue-800 flex items-center justify-center gap-2 touch-manipulation"
                        >
                          <Check className="h-4 w-4" />
                          Mark Complete
                        </Button>
                      )}

                      {/* View Details Button (always visible) */}
                      <button
                        onClick={() => openDetailsModal(order)}
                        className="min-h-[44px] px-4 py-2.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 active:bg-blue-100 text-sm font-medium rounded-lg border border-blue-200 transition-colors touch-manipulation"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Action Modal */}
      {actionModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">{getActionModalTitle()}</h2>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={closeActionModal}
                disabled={submitting}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {/* Order Summary */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Customization</p>
                <p className="font-medium text-gray-900">{selectedOrder.customization?.name}</p>
                <p className="text-sm text-gray-600 mt-1">Customer: {selectedOrder.customer?.name}</p>
              </div>

              {/* Accept Form */}
              {actionType === 'accept' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quoted Price ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={quotedPrice}
                      onChange={(e) => setQuotedPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Estimated Due Date
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      min={getTodayDate()}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={submitting}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes for Customer
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Add any notes or special instructions..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      disabled={submitting}
                    />
                  </div>
                </div>
              )}

              {/* Reject Form */}
              {actionType === 'reject' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Rejection (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    placeholder="Let the customer know why you're rejecting this order..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    disabled={submitting}
                  />
                </div>
              )}

              {/* Complete Form */}
              {actionType === 'complete' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Completion Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Add any final notes about the completed order..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    disabled={submitting}
                  />
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <Button
                variant="secondary"
                onClick={closeActionModal}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleActionSubmit}
                disabled={submitting}
                className={
                  actionType === 'reject'
                    ? 'bg-red-600 hover:bg-red-700'
                    : actionType === 'complete'
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-green-600 hover:bg-green-700'
                }
              >
                {submitting ? 'Processing...' : actionType === 'accept' ? 'Accept & Quote' : actionType === 'reject' ? 'Reject Order' : 'Complete Order'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {detailsModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Order Details</h2>
                <p className="text-sm text-gray-500 mt-1">Order #{selectedOrder.id}</p>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={closeDetailsModal}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Status and Dates Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Status</p>
                  <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(selectedOrder.status)}`}>
                    {getDisplayStatus(selectedOrder.status)}
                  </span>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Order Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <p className="font-medium text-gray-900">{formatDate(selectedOrder.created_at)}</p>
                  </div>
                </div>
              </div>

              {/* Customer Information */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <User className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium text-gray-900">{selectedOrder.customer?.name || 'Not available'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{selectedOrder.customer?.email || 'Not available'}</p>
                  </div>
                </div>
              </div>

              {/* Customization Details */}
              {selectedOrder.customization && (
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Scissors className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Customization Details</h3>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-900">{selectedOrder.customization.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Outfit Type</p>
                      <p className="font-medium text-gray-900 capitalize">{selectedOrder.customization.outfit_type || 'N/A'}</p>
                    </div>

                    {/* Design Specifications */}
                    {(selectedOrder.customization.sleeves || selectedOrder.customization.neckline || selectedOrder.customization.corset) && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 p-3 bg-gray-50 rounded-md">
                        {selectedOrder.customization.sleeves && (
                          <div>
                            <p className="text-xs text-gray-600">Sleeves</p>
                            <p className="text-sm font-medium text-gray-900 capitalize">{selectedOrder.customization.sleeves}</p>
                          </div>
                        )}
                        {selectedOrder.customization.neckline && (
                          <div>
                            <p className="text-xs text-gray-600">Neckline</p>
                            <p className="text-sm font-medium text-gray-900 capitalize">{selectedOrder.customization.neckline}</p>
                          </div>
                        )}
                        {selectedOrder.customization.corset && (
                          <div>
                            <p className="text-xs text-gray-600">Corset</p>
                            <p className="text-sm font-medium text-gray-900 capitalize">{selectedOrder.customization.corset}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Color */}
                    {selectedOrder.customization.color && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Color</p>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-8 h-8 rounded-full border-2 border-gray-300"
                            style={{ backgroundColor: selectedOrder.customization.color }}
                          ></div>
                          <p className="font-medium text-gray-900">{selectedOrder.customization.color}</p>
                        </div>
                      </div>
                    )}

                    {/* Measurements */}
                    {selectedOrder.customization.measurements && Object.keys(selectedOrder.customization.measurements).length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Ruler className="h-4 w-4 text-gray-600" />
                          <p className="text-sm font-medium text-gray-700">Measurements</p>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-3 bg-gray-50 rounded-md">
                          {Object.entries(selectedOrder.customization.measurements).map(([key, value]) => (
                            <div key={key}>
                              <p className="text-xs text-gray-600 capitalize">{key.replace(/_/g, ' ')}</p>
                              <p className="text-sm font-medium text-gray-900">{value}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Images */}
                    {selectedOrder.customization.images && selectedOrder.customization.images.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Inspiration Images</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {selectedOrder.customization.images.map((image, index) => (
                            <div key={index} className="aspect-square bg-gray-100 rounded-md overflow-hidden">
                              <img
                                src={image.url || image}
                                alt={`Inspiration ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Order Timeline */}
              <div className="border rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Order Timeline</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 mt-2 rounded-full bg-blue-500"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Order Created</p>
                      <p className="text-xs text-gray-600">{formatDate(selectedOrder.created_at)}</p>
                    </div>
                  </div>
                  {selectedOrder.due_date && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Expected Due Date</p>
                        <p className="text-xs text-gray-600">{formatDate(selectedOrder.due_date)}</p>
                      </div>
                    </div>
                  )}
                  {selectedOrder.completed_at && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-green-500"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Completed</p>
                        <p className="text-xs text-gray-600">{formatDate(selectedOrder.completed_at)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Pricing Information */}
              {(selectedOrder.quoted_price || selectedOrder.agreed_price) && (
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Pricing</h3>
                  </div>
                  <div className="space-y-2">
                    {selectedOrder.quoted_price && (
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-gray-600">Quoted Price</p>
                        <p className="text-lg font-semibold text-gray-900">${parseFloat(selectedOrder.quoted_price).toFixed(2)}</p>
                      </div>
                    )}
                    {selectedOrder.agreed_price && (
                      <div className="flex justify-between items-center p-2 bg-green-50 rounded-md">
                        <p className="text-sm font-medium text-green-900">Agreed Price</p>
                        <p className="text-lg font-bold text-green-900">${parseFloat(selectedOrder.agreed_price).toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedOrder.notes && (
                <div className="border rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Order Notes</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedOrder.notes}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 sticky bottom-0 bg-white">
              <Button
                variant="secondary"
                onClick={closeDetailsModal}
              >
                Close
              </Button>
              {/* Action buttons based on status */}
              {selectedOrder.status === 'pending' && (
                <>
                  <Button
                    onClick={() => {
                      closeDetailsModal();
                      openActionModal(selectedOrder, 'accept');
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Accept Order
                  </Button>
                  <Button
                    onClick={() => {
                      closeDetailsModal();
                      openActionModal(selectedOrder, 'reject');
                    }}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Reject Order
                  </Button>
                </>
              )}
              {selectedOrder.status === 'in_progress' && (
                <Button
                  onClick={() => {
                    closeDetailsModal();
                    openActionModal(selectedOrder, 'complete');
                  }}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Mark Complete
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersManagementPage;

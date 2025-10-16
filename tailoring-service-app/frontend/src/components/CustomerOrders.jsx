import { useState, useEffect } from 'react';
import { Scissors, DollarSign, Calendar, X, Clock, User, Ruler, Palette, Star } from 'lucide-react';
import LoadingSpinner from '../partials/ui/LoadingSpinner';
import Button from '../partials/ui/Button';
import ReviewModal from '../partials/modals/ReviewModal';
import { orderService } from '../services/api';

const CustomerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [orderToReview, setOrderToReview] = useState(null);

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

  // Approve quoted price
  const handleApprovePrice = async (orderId) => {
    try {
      await orderService.approvePrice(orderId);
      // Refresh orders to show updated status
      fetchOrders();
      alert('Price approved! Your order is now in progress.');
    } catch (err) {
      setError('Failed to approve price. Please try again.');
    }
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

  // Open review modal
  const openReviewModal = (order) => {
    setOrderToReview(order);
    setReviewModalOpen(true);
  };

  // Close review modal
  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setOrderToReview(null);
  };

  // Handle review submission success
  const handleReviewSuccess = () => {
    // Refresh orders to update review status
    fetchOrders();
    closeReviewModal();
  };

  // Map backend status to display status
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
        return 'bg-gray-100 text-gray-800';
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

  // Filter orders by status
  const filteredOrders = orders.filter(order => {
    if (statusFilter === 'all') return true;
    return order.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
          <p className="text-gray-600 mt-1">Track your customization orders</p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'accepted', label: 'Awaiting Approval' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              statusFilter === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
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
          <span className="ml-3 text-gray-600">Loading your orders...</span>
        </div>
      ) : (
        <>
          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Scissors className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600 mb-4">
                {statusFilter === 'all'
                  ? "You haven't submitted any orders yet."
                  : `No ${getDisplayStatus(statusFilter).toLowerCase()} orders found.`
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Left Section */}
                    <div className="flex items-start space-x-4">
                      <div className="h-16 w-16 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
                        <Scissors className="h-6 w-6 text-gray-400" />
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {order.customization?.name || 'Customization'}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {order.tailor?.name || 'Tailor'}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <p className="text-sm text-gray-500">
                            Ordered: {formatDate(order.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Right Section */}
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Status and Dates */}
                      <div className="flex flex-col gap-2">
                        <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(order.status)}`}>
                          {getDisplayStatus(order.status)}
                        </span>
                        {order.due_date && (
                          <p className="text-sm text-gray-600">
                            Due: {formatDate(order.due_date)}
                          </p>
                        )}
                      </div>

                      {/* Price and Actions */}
                      <div className="flex flex-col items-start lg:items-end gap-2">
                        {/* Price Display */}
                        {order.status === 'accepted' && order.quoted_price && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4 text-gray-500" />
                            <p className="text-lg font-semibold text-gray-900">
                              ${parseFloat(order.quoted_price).toFixed(2)}
                            </p>
                          </div>
                        )}
                        {order.status === 'in_progress' && order.agreed_price && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4 text-gray-500" />
                            <p className="text-lg font-semibold text-gray-900">
                              ${parseFloat(order.agreed_price).toFixed(2)}
                            </p>
                          </div>
                        )}
                        {order.status === 'completed' && order.agreed_price && (
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4 text-gray-500" />
                            <p className="text-lg font-semibold text-gray-900">
                              ${parseFloat(order.agreed_price).toFixed(2)}
                            </p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2">
                          {/* Approve Price Button for Accepted Orders */}
                          {order.status === 'accepted' && order.quoted_price && (
                            <Button
                              size="sm"
                              onClick={() => handleApprovePrice(order.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Approve ${parseFloat(order.quoted_price).toFixed(2)}
                            </Button>
                          )}

                          {/* Write Review Button for Completed Orders */}
                          {order.status === 'completed' && !order.review && (
                            <Button
                              size="sm"
                              onClick={() => openReviewModal(order)}
                              variant="secondary"
                              className="border-yellow-400 text-yellow-700 hover:bg-yellow-50"
                            >
                              <Star className="h-4 w-4 mr-1" />
                              Write Review
                            </Button>
                          )}

                          {/* View Details Button */}
                          <button
                            onClick={() => openDetailsModal(order)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            View Details
                          </button>
                        </div>

                        {/* Notes if available */}
                        {order.notes && (
                          <p className="text-xs text-gray-500 italic max-w-xs text-left lg:text-right">
                            Note: {order.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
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

              {/* Tailor Information */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <User className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Tailor Information</h3>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium text-gray-900">{selectedOrder.tailor?.name || 'Not available'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{selectedOrder.tailor?.email || 'Not available'}</p>
                  </div>
                </div>
              </div>

              {/* Customization Details */}
              {selectedOrder.customization && (
                <div className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Scissors className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Your Customization</h3>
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
                          <p className="text-sm font-medium text-gray-700">Your Measurements</p>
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
                      <p className="text-sm font-medium text-gray-900">Order Submitted</p>
                      <p className="text-xs text-gray-600">{formatDate(selectedOrder.created_at)}</p>
                    </div>
                  </div>
                  {selectedOrder.status !== 'pending' && selectedOrder.status !== 'cancelled' && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-green-500"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Order Accepted by Tailor</p>
                        <p className="text-xs text-gray-600">Tailor has reviewed your order</p>
                      </div>
                    </div>
                  )}
                  {selectedOrder.due_date && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-yellow-500"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Expected Completion</p>
                        <p className="text-xs text-gray-600">{formatDate(selectedOrder.due_date)}</p>
                      </div>
                    </div>
                  )}
                  {selectedOrder.completed_at && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-purple-500"></div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Order Completed</p>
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

                  {/* Price approval prompt */}
                  {selectedOrder.status === 'accepted' && selectedOrder.quoted_price && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <p className="text-sm text-yellow-900">
                        The tailor has quoted ${parseFloat(selectedOrder.quoted_price).toFixed(2)} for this order.
                        Please review and approve to proceed.
                      </p>
                    </div>
                  )}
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
              {/* Approve Price button for accepted orders */}
              {selectedOrder.status === 'accepted' && selectedOrder.quoted_price && (
                <Button
                  onClick={() => {
                    handleApprovePrice(selectedOrder.id);
                    closeDetailsModal();
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Approve ${parseFloat(selectedOrder.quoted_price).toFixed(2)}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalOpen && orderToReview && (
        <ReviewModal
          isOpen={reviewModalOpen}
          onClose={closeReviewModal}
          order={orderToReview}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
};

export default CustomerOrders;
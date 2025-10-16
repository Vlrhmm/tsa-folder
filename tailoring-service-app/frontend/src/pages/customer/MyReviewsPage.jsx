import { useState, useEffect } from 'react';
import { Star, Trash2, Edit2 } from 'lucide-react';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import ReviewCard from '../../partials/cards/ReviewCard';
import ReviewModal from '../../partials/modals/ReviewModal';
import Button from '../../partials/ui/Button';
import { reviewService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/**
 * MyReviewsPage - Customer page to view and manage all reviews they've written
 */
const MyReviewsPage = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Fetch reviews on mount
  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reviewService.getMyReviews('given');
      setReviews(data);
    } catch (err) {
      setError('Failed to load reviews. Please try again.');
      console.error('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate average rating given
  const calculateAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  // Handle edit review
  const handleEdit = (review) => {
    setSelectedReview(review);
    setReviewModalOpen(true);
  };

  // Handle delete review
  const handleDelete = async (review) => {
    if (deleteConfirmId === review.id) {
      // User confirmed, proceed with deletion
      try {
        await reviewService.deleteReview(review.id);
        await fetchReviews(); // Refresh list
        setDeleteConfirmId(null);
      } catch (err) {
        setError('Failed to delete review. Please try again.');
      }
    } else {
      // First click, show confirmation
      setDeleteConfirmId(review.id);
      // Auto-cancel confirmation after 5 seconds
      setTimeout(() => setDeleteConfirmId(null), 5000);
    }
  };

  // Handle review modal close
  const closeReviewModal = () => {
    setReviewModalOpen(false);
    setSelectedReview(null);
  };

  // Handle review update success
  const handleReviewSuccess = () => {
    fetchReviews();
    closeReviewModal();
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>
          <p className="text-gray-600 mt-1">Manage all reviews you've written</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchReviews();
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
          <span className="ml-3 text-gray-600">Loading your reviews...</span>
        </div>
      ) : (
        <>
          {/* Summary Card */}
          {reviews.length > 0 && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Your Review Stats</h2>
                  <div className="flex items-center space-x-6">
                    <div>
                      <p className="text-sm text-gray-600">Total Reviews</p>
                      <p className="text-3xl font-bold text-blue-600">{reviews.length}</p>
                    </div>
                    <div className="h-12 w-px bg-gray-300"></div>
                    <div>
                      <p className="text-sm text-gray-600">Average Rating Given</p>
                      <div className="flex items-center space-x-2">
                        <p className="text-3xl font-bold text-blue-600">{calculateAverageRating()}</p>
                        <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Star className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
              <p className="text-gray-600 mb-4">
                You haven't written any reviews. Complete an order and share your experience!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="space-y-4">
                    {/* Review Card with Tailor Info */}
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                      {/* Left: Review content */}
                      <div className="flex-1">
                        <ReviewCard
                          review={review}
                          canEdit={false}
                        />
                      </div>

                      {/* Right: Order info and actions */}
                      <div className="lg:w-64 flex flex-col space-y-3">
                        {/* Tailor info */}
                        {review.tailor && (
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-600 mb-1">Reviewed Tailor</p>
                            <p className="font-medium text-gray-900">{review.tailor.name}</p>
                            {review.tailor.business_name && (
                              <p className="text-sm text-gray-600">{review.tailor.business_name}</p>
                            )}
                          </div>
                        )}

                        {/* Order info */}
                        {review.order && (
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-600 mb-1">Order Details</p>
                            <p className="text-sm text-gray-900">
                              {review.order.customization?.name || 'Customization'}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Completed: {formatDate(review.order.completed_at || review.order.created_at)}
                            </p>
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex flex-col space-y-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleEdit(review)}
                            className="w-full"
                          >
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit Review
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(review)}
                            className={`w-full ${
                              deleteConfirmId === review.id
                                ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                : 'text-red-600 hover:text-red-700 hover:bg-red-50'
                            }`}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {deleteConfirmId === review.id ? 'Confirm Delete?' : 'Delete Review'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Edit Review Modal */}
      {reviewModalOpen && selectedReview && selectedReview.order && (
        <ReviewModal
          isOpen={reviewModalOpen}
          onClose={closeReviewModal}
          order={selectedReview.order}
          existingReview={selectedReview}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
};

export default MyReviewsPage;

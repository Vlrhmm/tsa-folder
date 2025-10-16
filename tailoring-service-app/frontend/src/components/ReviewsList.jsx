import { useState, useEffect } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import ReviewCard from '../partials/cards/ReviewCard';
import StarRating from '../partials/ui/StarRating';
import Button from '../partials/ui/Button';
import LoadingSpinner from '../partials/ui/LoadingSpinner';

/**
 * ReviewsList component for displaying reviews with pagination
 * @param {number} tailorId - ID of the tailor whose reviews to display
 * @param {function} fetchReviews - Function to fetch reviews (receives page number)
 * @param {function} onEdit - Callback when edit button is clicked (optional)
 * @param {function} onDelete - Callback when delete button is clicked (optional)
 * @param {function} currentUserId - ID of current user to determine if they can edit
 */
const ReviewsList = ({
  tailorId,
  fetchReviews,
  onEdit,
  onDelete,
  currentUserId = null
}) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  useEffect(() => {
    loadReviews(currentPage);
  }, [currentPage, tailorId]);

  const loadReviews = async (page) => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchReviews(page);

      setReviews(data.data || []);
      setCurrentPage(data.current_page || 1);
      setTotalPages(data.last_page || 1);
      setTotalReviews(data.total || 0);

      // Calculate average rating from fetched reviews
      if (data.data && data.data.length > 0) {
        const avg = data.data.reduce((sum, review) => sum + review.rating, 0) / data.data.length;
        setAverageRating(avg);
      }
    } catch (err) {
      setError('Failed to load reviews. Please try again.');
      console.error('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
        <p className="text-gray-600">Be the first to review this tailor!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Reviews summary */}
      {totalReviews > 0 && (
        <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-4xl font-bold text-gray-900">
                  {averageRating.toFixed(1)}
                </span>
                <div>
                  <StarRating rating={averageRating} size="md" />
                  <p className="text-sm text-gray-600 mt-1">
                    Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews list */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            canEdit={currentUserId && review.user_id === currentUserId}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewsList;

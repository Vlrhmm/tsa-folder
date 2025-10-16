import { useState, useEffect } from 'react';
import { Star, TrendingUp, TrendingDown, Minus, ChevronDown } from 'lucide-react';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import ReviewCard from '../../partials/cards/ReviewCard';
import StarRating from '../../partials/ui/StarRating';
import Input from '../../partials/ui/Input';
import Select from '../../partials/ui/Select';
import { reviewService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

/**
 * ReviewsManagementPage - Tailor page to view all reviews they've received with analytics
 */
const ReviewsManagementPage = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ratingFilter, setRatingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');

  // Analytics state
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [ratingDistribution, setRatingDistribution] = useState({
    5: 0, 4: 0, 3: 0, 2: 0, 1: 0
  });

  // Fetch reviews on mount
  useEffect(() => {
    fetchReviews();
  }, []);

  // Apply filters and sorting when data changes
  useEffect(() => {
    applyFiltersAndSort();
  }, [reviews, ratingFilter, sortBy, searchQuery]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reviewService.getMyReviews('received');
      setReviews(data);
      calculateAnalytics(data);
    } catch (err) {
      setError('Failed to load reviews. Please try again.');
      console.error('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate analytics from reviews
  const calculateAnalytics = (reviewsData) => {
    if (!reviewsData || reviewsData.length === 0) {
      setAverageRating(0);
      setTotalReviews(0);
      setRatingDistribution({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
      return;
    }

    const total = reviewsData.length;
    const sum = reviewsData.reduce((acc, review) => acc + review.rating, 0);
    const average = sum / total;

    // Calculate distribution
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsData.forEach(review => {
      distribution[review.rating] = (distribution[review.rating] || 0) + 1;
    });

    setAverageRating(average);
    setTotalReviews(total);
    setRatingDistribution(distribution);
  };

  // Apply filters and sorting
  const applyFiltersAndSort = () => {
    let filtered = [...reviews];

    // Filter by rating
    if (ratingFilter !== 'all') {
      const filterRating = parseInt(ratingFilter);
      filtered = filtered.filter(review => review.rating === filterRating);
    }

    // Filter by search query (customer name or review text)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(review =>
        review.user?.name?.toLowerCase().includes(query) ||
        review.review_text?.toLowerCase().includes(query)
      );
    }

    // Sort reviews
    switch (sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        break;
      case 'highest':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'lowest':
        filtered.sort((a, b) => a.rating - b.rating);
        break;
      default:
        break;
    }

    setFilteredReviews(filtered);
  };

  // Calculate percentage for distribution bars
  const getDistributionPercentage = (count) => {
    if (totalReviews === 0) return 0;
    return (count / totalReviews) * 100;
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
          <h1 className="text-2xl font-bold text-gray-900">Reviews & Ratings</h1>
          <p className="text-gray-600 mt-1">View all reviews from your customers</p>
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
          <span className="ml-3 text-gray-600">Loading reviews...</span>
        </div>
      ) : (
        <>
          {/* Analytics Summary Section */}
          {totalReviews > 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Overall Performance</h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Average Rating */}
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-gray-900 mb-2">
                      {averageRating.toFixed(1)}
                    </div>
                    <StarRating rating={averageRating} size="lg" />
                    <p className="text-sm text-gray-600 mt-2">
                      Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                    </p>
                  </div>

                  <div className="h-24 w-px bg-gray-200"></div>

                  {/* Rating Distribution */}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700 mb-3">Rating Distribution</p>
                    <div className="space-y-2">
                      {[5, 4, 3, 2, 1].map(rating => (
                        <div key={rating} className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600 w-8">{rating} ★</span>
                          <div className="flex-1 bg-gray-100 rounded-full h-2">
                            <div
                              className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${getDistributionPercentage(ratingDistribution[rating])}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 w-8 text-right">
                            {ratingDistribution[rating]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Quick Stats (placeholder for future trends) */}
                <div className="flex items-center justify-center border-l border-gray-200 pl-6">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-3">
                      <Star className="h-8 w-8 text-blue-600" />
                    </div>
                    <p className="text-sm text-gray-600">
                      Keep delivering excellent service to maintain your high rating!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters and Sorting Section */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Search Reviews
                </label>
                <Input
                  type="text"
                  placeholder="Customer name or review text..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Filter by Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Filter by Rating
                </label>
                <Select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                >
                  <option value="all">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </Select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sort By
                </label>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </Select>
              </div>
            </div>

            {/* Results count */}
            {searchQuery || ratingFilter !== 'all' ? (
              <div className="mt-4 text-sm text-gray-600">
                Showing {filteredReviews.length} of {totalReviews} reviews
              </div>
            ) : null}
          </div>

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Star className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {reviews.length === 0 ? 'No reviews yet' : 'No matching reviews'}
              </h3>
              <p className="text-gray-600 mb-4">
                {reviews.length === 0
                  ? 'Complete orders to receive reviews from your customers.'
                  : 'Try adjusting your filters to see more reviews.'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReviews.map((review) => (
                <div key={review.id} className="bg-white p-6 rounded-lg shadow-sm border">
                  <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                    {/* Left: Review content */}
                    <div className="flex-1">
                      <ReviewCard
                        review={review}
                        canEdit={false}
                      />
                    </div>

                    {/* Right: Order info */}
                    <div className="lg:w-64">
                      {review.order && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-xs text-gray-600 mb-1">Order Details</p>
                          <p className="text-sm text-gray-900">
                            {review.order.customization?.name || 'Customization'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Completed: {formatDate(review.order.completed_at || review.order.created_at)}
                          </p>
                          {review.order.agreed_price && (
                            <p className="text-xs text-gray-500 mt-1">
                              Value: ${parseFloat(review.order.agreed_price).toFixed(2)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ReviewsManagementPage;

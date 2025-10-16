import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, FileText, Bell, Calendar, Star, ArrowRight } from 'lucide-react';
import StatCard from '../../partials/cards/StatCard';
import StatusBadge from '../../partials/ui/StatusBadge';
import ReviewCard from '../../partials/cards/ReviewCard';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import { reviewService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DashboardPage = ({ tailorData, orders, setActiveSection }) => {
  const { currentUser } = useAuth();
  const [ratingData, setRatingData] = useState({ average: 0, total: 0 });
  const [recentReviews, setRecentReviews] = useState([]);
  const [loadingRating, setLoadingRating] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // Fetch rating data
  useEffect(() => {
    const fetchRatingData = async () => {
      if (!currentUser?.id) return;

      try {
        setLoadingRating(true);
        const response = await reviewService.getTailorRating(currentUser.id);
        setRatingData({
          average: response.average_rating || 0,
          total: response.total_reviews || 0
        });
      } catch (error) {
        console.error('Error fetching rating data:', error);
        setRatingData({ average: 0, total: 0 });
      } finally {
        setLoadingRating(false);
      }
    };

    fetchRatingData();
  }, [currentUser?.id]);

  // Fetch recent reviews
  useEffect(() => {
    const fetchRecentReviews = async () => {
      try {
        setLoadingReviews(true);
        const response = await reviewService.getMyReviews('received');
        // Get the first 5 reviews
        const reviews = Array.isArray(response) ? response : response.data || [];
        setRecentReviews(reviews.slice(0, 5));
      } catch (error) {
        console.error('Error fetching recent reviews:', error);
        setRecentReviews([]);
      } finally {
        setLoadingReviews(false);
      }
    };

    fetchRecentReviews();
  }, []);

  const handleViewAllReviews = () => {
    setActiveSection('reviews');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Welcome back, {tailorData.profile.name}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          icon={DollarSign}
          title="Total Revenue"
          value={`$${tailorData.stats.totalRevenue}`}
          iconColor="text-green-600"
          iconBgColor="bg-green-100"
        />
        <StatCard
          icon={TrendingUp}
          title="Expenses"
          value={`$${tailorData.stats.totalExpenses}`}
          iconColor="text-red-600"
          iconBgColor="bg-red-100"
        />
        <StatCard
          icon={TrendingUp}
          title="Profit"
          value={`$${tailorData.stats.profit}`}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100"
        />
        <StatCard
          icon={FileText}
          title="Active Orders"
          value={tailorData.stats.activeOrders}
          iconColor="text-purple-600"
          iconBgColor="bg-purple-100"
        />
        <StatCard
          icon={Star}
          title="Average Rating"
          value={loadingRating ? '...' : ratingData.average.toFixed(1)}
          subtitle={loadingRating ? 'Loading...' : `${ratingData.total} review${ratingData.total !== 1 ? 's' : ''}`}
          iconColor="text-yellow-600"
          iconBgColor="bg-yellow-100"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                  <StatusBadge status={order.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Reviews</h3>
            <Star className="h-5 w-5 text-yellow-500" />
          </div>

          {loadingReviews ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="md" />
            </div>
          ) : recentReviews.length > 0 ? (
            <>
              <div className="space-y-3">
                {recentReviews.map((review) => (
                  <div key={review.id} className="p-3 bg-gray-50 rounded-md border border-gray-100">
                    <div className="flex items-start justify-between mb-2">
                      <p className="text-sm font-medium text-gray-900">
                        {review.user?.name || 'Anonymous'}
                      </p>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium text-gray-900">{review.rating}</span>
                      </div>
                    </div>
                    {review.review_text && (
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {review.review_text}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(review.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                ))}
              </div>
              <button
                onClick={handleViewAllReviews}
                className="mt-4 w-full flex items-center justify-center text-sm text-blue-600 hover:text-blue-700 font-medium py-2 border-t border-gray-100"
              >
                View All Reviews
                <ArrowRight className="h-4 w-4 ml-1" />
              </button>
            </>
          ) : (
            <div className="text-center py-8">
              <Star className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No reviews yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Complete orders to receive reviews
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
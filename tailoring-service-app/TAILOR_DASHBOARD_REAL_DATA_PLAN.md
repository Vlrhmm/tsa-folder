# Plan: Update Tailor Dashboard to Use Real Data

## Current State Analysis

The Tailor dashboard currently uses mock data from `frontend/src/data/sampleData.js`:

### Mock Data Being Used:
- **Revenue/Expenses/Profit**: Static mock values (totalRevenue: 15420, totalExpenses: 8230, profit: 7190)
- **Active Orders**: Mock count (12)
- **Profile Name**: From tailorData.profile.name
- **Notifications**: 3 hardcoded notifications with static messages
- **Upcoming Due Dates**: Using mock orders array passed as props

### Real Data Already Integrated:
- **Average Rating**: ✅ Already using real API data via `reviewService.getTailorRating()`
- **Recent Reviews**: ✅ Already using real API data via `reviewService.getMyReviews('received')`

### Location in Code:
- **File**: `frontend/src/pages/tailor/DashboardPage.jsx`
- **Props Received**: `tailorData`, `orders`, `setActiveSection`
- **Called From**: `frontend/src/App.jsx` (line 114, 128)

## Implementation Plan

### Phase 1: Backend API Development

#### 1.1 Create Dashboard Stats API

**New File**: `backend/app/Http/Controllers/Api/DashboardController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats(): JsonResponse
    {
        $user = auth()->user();

        if ($user->user_type !== 'tailor') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Calculate stats from orders
        $stats = [
            'totalRevenue' => Order::where('tailor_id', $user->id)
                ->where('status', 'completed')
                ->sum('agreed_price') ?? 0,

            'totalExpenses' => 0, // No expense tracking yet

            'activeOrders' => Order::where('tailor_id', $user->id)
                ->whereIn('status', ['pending', 'accepted', 'in_progress'])
                ->count(),

            'completedOrders' => Order::where('tailor_id', $user->id)
                ->where('status', 'completed')
                ->count(),
        ];

        $stats['profit'] = $stats['totalRevenue'] - $stats['totalExpenses'];

        // Profile data
        $profile = [
            'name' => $user->business_name ?? $user->name,
            'email' => $user->email,
            'phone' => $user->contact_phone,
            'address' => $user->address,
            'location' => $user->location,
        ];

        return response()->json([
            'stats' => $stats,
            'profile' => $profile,
        ]);
    }
}
```

**Update File**: `backend/routes/api.php`

Add inside the `Route::middleware('auth:api')->group()`:

```php
// Dashboard (Tailor only)
Route::get('dashboard/stats', [DashboardController::class, 'stats']);
```

Don't forget to add the import at the top:
```php
use App\Http\Controllers\Api\DashboardController;
```

#### 1.2 Create Notifications System (Basic)

**New File**: `backend/app/Http/Controllers/Api/NotificationController.php`

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class NotificationController extends Controller
{
    public function index(): JsonResponse
    {
        $user = auth()->user();
        $notifications = [];

        if ($user->user_type === 'tailor') {
            // Orders due within 2 days (urgent)
            $urgentOrders = Order::where('tailor_id', $user->id)
                ->whereIn('status', ['accepted', 'in_progress'])
                ->whereNotNull('due_date')
                ->whereBetween('due_date', [now(), now()->addDays(2)])
                ->with('customer')
                ->get();

            foreach ($urgentOrders as $order) {
                $notifications[] = [
                    'id' => 'urgent_' . $order->id,
                    'message' => "Order #{$order->id} due " . Carbon::parse($order->due_date)->diffForHumans(),
                    'type' => 'urgent',
                    'date' => $order->due_date->toDateString(),
                    'order_id' => $order->id,
                ];
            }

            // New pending orders (info)
            $pendingOrders = Order::where('tailor_id', $user->id)
                ->where('status', 'pending')
                ->with('customer')
                ->latest()
                ->take(3)
                ->get();

            foreach ($pendingOrders as $order) {
                $notifications[] = [
                    'id' => 'pending_' . $order->id,
                    'message' => "New order from {$order->customer->name}",
                    'type' => 'info',
                    'date' => $order->created_at->toDateString(),
                    'order_id' => $order->id,
                ];
            }

            // Recently completed orders (success)
            $completedOrders = Order::where('tailor_id', $user->id)
                ->where('status', 'completed')
                ->whereDate('completed_at', '>=', now()->subDays(7))
                ->with('customer')
                ->latest('completed_at')
                ->take(2)
                ->get();

            foreach ($completedOrders as $order) {
                $notifications[] = [
                    'id' => 'completed_' . $order->id,
                    'message' => "Order #{$order->id} completed successfully",
                    'type' => 'success',
                    'date' => $order->completed_at->toDateString(),
                    'order_id' => $order->id,
                ];
            }
        } else {
            // Customer notifications (future implementation)
            // For now, return empty for customers
        }

        // Sort by date (most recent first) and limit to 5
        usort($notifications, function($a, $b) {
            return strtotime($b['date']) - strtotime($a['date']);
        });

        $notifications = array_slice($notifications, 0, 5);

        return response()->json($notifications);
    }
}
```

**Update File**: `backend/routes/api.php`

Add inside the `Route::middleware('auth:api')->group()`:

```php
// Notifications
Route::get('notifications', [NotificationController::class, 'index']);
```

Don't forget to add the import at the top:
```php
use App\Http\Controllers\Api\NotificationController;
```

### Phase 2: Frontend Service Layer

**Update File**: `frontend/src/services/api.js`

Add these services at the end of the file (before the export):

```javascript
// Dashboard service for tailor dashboard stats
export const dashboardService = {
  // Get dashboard statistics (tailor only)
  getStats: async () => {
    const response = await apiClient.get('/dashboard/stats');
    return response;
  }
};

// Notification service for user notifications
export const notificationService = {
  // Get recent notifications for the current user
  getNotifications: async () => {
    const response = await apiClient.get('/notifications');
    return Array.isArray(response) ? response : response.data || [];
  }
};
```

### Phase 3: Frontend Component Updates

#### 3.1 Update DashboardPage Component

**Update File**: `frontend/src/pages/tailor/DashboardPage.jsx`

Replace the current component with this implementation:

```javascript
import { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, FileText, Bell, Calendar, Star, ArrowRight } from 'lucide-react';
import StatCard from '../../partials/cards/StatCard';
import StatusBadge from '../../partials/ui/StatusBadge';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import { reviewService, dashboardService, notificationService, orderService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const DashboardPage = ({ setActiveSection }) => {
  const { currentUser } = useAuth();

  // State for dashboard data
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    profit: 0,
    activeOrders: 0,
    completedOrders: 0
  });
  const [profile, setProfile] = useState({ name: '' });
  const [notifications, setNotifications] = useState([]);
  const [upcomingOrders, setUpcomingOrders] = useState([]);
  const [ratingData, setRatingData] = useState({ average: 0, total: 0 });
  const [recentReviews, setRecentReviews] = useState([]);

  // Loading states
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingRating, setLoadingRating] = useState(true);
  const [loadingReviews, setLoadingReviews] = useState(true);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoadingStats(true);
        const response = await dashboardService.getStats();
        setStats(response.stats || {
          totalRevenue: 0,
          totalExpenses: 0,
          profit: 0,
          activeOrders: 0,
          completedOrders: 0
        });
        setProfile(response.profile || { name: currentUser?.name || '' });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchStats();
  }, [currentUser]);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoadingNotifications(true);
        const response = await notificationService.getNotifications();
        setNotifications(response);
      } catch (error) {
        console.error('Error fetching notifications:', error);
        setNotifications([]);
      } finally {
        setLoadingNotifications(false);
      }
    };

    fetchNotifications();
  }, []);

  // Fetch upcoming orders (non-completed orders with due dates)
  useEffect(() => {
    const fetchUpcomingOrders = async () => {
      try {
        setLoadingOrders(true);
        const response = await orderService.getOrders();
        const orders = Array.isArray(response) ? response : response.data || [];

        // Filter for non-completed orders and map to dashboard format
        const upcoming = orders
          .filter(order => order.status !== 'completed' && order.status !== 'cancelled')
          .slice(0, 5)
          .map(order => ({
            id: order.id,
            customerName: order.customer?.name || 'Unknown Customer',
            item: order.customization?.name || 'Custom Order',
            status: order.status,
            dueDate: order.due_date ? new Date(order.due_date).toLocaleDateString() : 'TBD',
            price: order.quoted_price || order.agreed_price || 0,
            priority: order.due_date ?
              (new Date(order.due_date) - new Date() < 2 * 24 * 60 * 60 * 1000 ? 'high' : 'medium')
              : 'low'
          }));

        setUpcomingOrders(upcoming);
      } catch (error) {
        console.error('Error fetching orders:', error);
        setUpcomingOrders([]);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchUpcomingOrders();
  }, []);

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
          Welcome back, {profile.name}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          icon={DollarSign}
          title="Total Revenue"
          value={loadingStats ? '...' : `$${stats.totalRevenue}`}
          iconColor="text-green-600"
          iconBgColor="bg-green-100"
        />
        <StatCard
          icon={TrendingUp}
          title="Expenses"
          value={loadingStats ? '...' : `$${stats.totalExpenses}`}
          iconColor="text-red-600"
          iconBgColor="bg-red-100"
        />
        <StatCard
          icon={TrendingUp}
          title="Profit"
          value={loadingStats ? '...' : `$${stats.profit}`}
          iconColor="text-blue-600"
          iconBgColor="bg-blue-100"
        />
        <StatCard
          icon={FileText}
          title="Active Orders"
          value={loadingStats ? '...' : stats.activeOrders}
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

      {/* Dashboard Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Notifications */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Notifications</h3>
            <Bell className="h-5 w-5 text-gray-400" />
          </div>
          {loadingNotifications ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="md" />
            </div>
          ) : notifications.length > 0 ? (
            <div className="space-y-3">
              {notifications.map((notification) => (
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
          ) : (
            <div className="text-center py-8">
              <Bell className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No notifications</p>
            </div>
          )}
        </div>

        {/* Upcoming Due Dates */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Due Dates</h3>
            <Calendar className="h-5 w-5 text-gray-400" />
          </div>
          {loadingOrders ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="md" />
            </div>
          ) : upcomingOrders.length > 0 ? (
            <div className="space-y-3">
              {upcomingOrders.map((order) => (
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
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No upcoming orders</p>
            </div>
          )}
        </div>

        {/* Recent Reviews */}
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
```

#### 3.2 Update App.jsx

**Update File**: `frontend/src/App.jsx`

Changes needed:
1. Remove imports of `tailorData` and `orders` from line 24-26
2. Update the DashboardPage calls to remove the props

Replace line 24-26:
```javascript
// REMOVE THESE:
import {
  tailorData,
  orders,
  tailorNavItems,
  customerNavItems
} from './data/sampleData';

// REPLACE WITH:
import {
  tailorNavItems,
  customerNavItems
} from './data/sampleData';
```

Update lines 114 and 128:
```javascript
// REPLACE:
return <DashboardPage tailorData={tailorData} orders={orders} setActiveSection={setActiveSection} />;

// WITH:
return <DashboardPage setActiveSection={setActiveSection} />;
```

### Phase 4: Testing Checklist

1. **Backend Testing**:
   - [ ] Test `/api/dashboard/stats` endpoint with tailor JWT token
   - [ ] Test `/api/notifications` endpoint with tailor JWT token
   - [ ] Verify stats calculations are correct
   - [ ] Verify notifications generate correctly based on orders

2. **Frontend Testing**:
   - [ ] Login with `john@tailor.com` / `password123`
   - [ ] Verify all stat cards show real data (or 0 if no data)
   - [ ] Verify loading states display correctly
   - [ ] Verify notifications show real order data
   - [ ] Verify upcoming orders show real data
   - [ ] Verify reviews and ratings still work
   - [ ] Test navigation to reviews page via "View All Reviews"
   - [ ] Check error handling when API fails

3. **Data Validation**:
   - [ ] Create test orders to verify revenue calculations
   - [ ] Mark orders as completed to test profit display
   - [ ] Verify active orders count matches pending/in_progress orders
   - [ ] Check notifications appear for orders due soon

### Notes

- **Expenses**: Currently returns 0 as there's no expense tracking system in the database. This can be enhanced later with a dedicated expenses table.
- **Notifications**: Generated dynamically from orders. No database persistence for MVP. Can be enhanced later with a notifications table for better tracking.
- **Performance**: All API calls are made in parallel where possible to minimize load time.
- **Error Handling**: Component gracefully handles API failures and displays empty states.
- **Backward Compatibility**: Mock data in `sampleData.js` can remain for other components that might still use it.

### Future Enhancements

1. Add expense tracking functionality
2. Persist notifications in database
3. Add real-time updates via WebSockets
4. Add date range filters for stats
5. Add data export functionality
6. Add charts/graphs for revenue trends

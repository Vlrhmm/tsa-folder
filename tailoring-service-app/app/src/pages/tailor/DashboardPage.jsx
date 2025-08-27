import { DollarSign, TrendingUp, FileText, Bell, Calendar } from 'lucide-react';
import StatCard from '../../partials/cards/StatCard';
import StatusBadge from '../../partials/ui/StatusBadge';

const DashboardPage = ({ tailorData, orders }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Welcome back, {tailorData.profile.name}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  <StatusBadge status={order.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
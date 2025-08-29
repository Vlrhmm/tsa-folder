const StatCard = ({ 
  icon: Icon, 
  title, 
  value, 
  iconColor = 'text-gray-600',
  iconBgColor = 'bg-gray-100',
  className = '' 
}) => (
  <div className={`bg-white p-6 rounded-lg shadow-sm border ${className}`}>
    <div className="flex items-center">
      <div className={`p-2 ${iconBgColor} rounded-md`}>
        <Icon className={`h-6 w-6 ${iconColor}`} />
      </div>
      <div className="ml-4">
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  </div>
);

export default StatCard;
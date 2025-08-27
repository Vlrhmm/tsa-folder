import { CheckCircle, Clock, Edit3, XCircle } from 'lucide-react';

const StatusBadge = ({ status, className = '' }) => {
  const getStatusConfig = (status) => {
    const configs = {
      completed: {
        label: 'Completed',
        icon: CheckCircle,
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        iconColor: 'text-green-500'
      },
      in_progress: {
        label: 'In Progress',
        icon: Clock,
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        iconColor: 'text-yellow-500'
      },
      draft: {
        label: 'Draft',
        icon: Edit3,
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-800',
        iconColor: 'text-gray-500'
      },
      cancelled: {
        label: 'Cancelled',
        icon: XCircle,
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        iconColor: 'text-red-500'
      },
      high: {
        label: 'High Priority',
        icon: null,
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
        iconColor: 'text-red-500'
      },
      medium: {
        label: 'Medium Priority',
        icon: null,
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        iconColor: 'text-yellow-500'
      },
      low: {
        label: 'Low Priority',
        icon: null,
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        iconColor: 'text-green-500'
      }
    };

    return configs[status] || {
      label: status || 'Unknown',
      icon: null,
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-800',
      iconColor: 'text-gray-500'
    };
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor} ${className}`}>
      {Icon && <Icon className={`h-3 w-3 mr-1 ${config.iconColor}`} />}
      {config.label}
    </span>
  );
};

export default StatusBadge;
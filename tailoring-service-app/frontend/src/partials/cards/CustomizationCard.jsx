import { Edit3, Eye, Trash2, Send } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';

const CustomizationCard = ({ customization, onView, onEdit, onDelete, onSubmitToTailor }) => {
  const getOutfitTypeIcon = (outfitType) => {
    const iconStyle = "w-8 h-8 p-1.5 rounded-lg bg-blue-50 text-blue-600";
    
    switch (outfitType) {
      case 'dress':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L8 6v16h8V6l-4-4z"/>
            </svg>
          </div>
        );
      case 'blouse':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 4h8v6l2 2v10H6V12l2-2V4z"/>
            </svg>
          </div>
        );
      case 'skirt':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 10h8v12H8z"/>
            </svg>
          </div>
        );
      case 'trousers':
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 4h8v8l-2 8h-4l-2-8V4z"/>
            </svg>
          </div>
        );
      default:
        return (
          <div className={iconStyle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L8 6v16h8V6l-4-4z"/>
            </svg>
          </div>
        );
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      {/* Card Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {getOutfitTypeIcon(customization.outfitType)}
            <div>
              <h3 className="font-semibold text-gray-900 text-lg">
                {customization.name}
              </h3>
              <p className="text-sm text-gray-500 capitalize">
                {customization.outfitType}
              </p>
            </div>
          </div>
          <StatusBadge status={customization.status} />
        </div>

        {/* Color Preview */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-gray-600">Color:</span>
          <div 
            className="w-6 h-6 rounded-full border-2 border-gray-200"
            style={{ backgroundColor: customization.configuration.color }}
          ></div>
        </div>

        {/* Dates */}
        <div className="text-sm text-gray-500 space-y-1">
          <div>Created: {formatDate(customization.createdDate)}</div>
          <div>Modified: {formatDate(customization.lastModified)}</div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="border-t border-gray-100 px-6 py-4">
        <div className="space-y-2">
          {/* Primary Actions */}
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onView && onView(customization)}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Eye className="h-4 w-4" />
              View
            </Button>
            <Button
              size="sm"
              onClick={() => onEdit && onEdit(customization)}
              className="flex-1 flex items-center justify-center gap-2"
            >
              <Edit3 className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete && onDelete(customization.id)}
              className="px-3 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Submit to Tailor Action - show for draft customizations */}
          {onSubmitToTailor && customization.status?.toLowerCase() === 'draft' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onSubmitToTailor(customization)}
              className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700"
            >
              <Send className="h-4 w-4" />
              Submit to Tailor
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomizationCard;
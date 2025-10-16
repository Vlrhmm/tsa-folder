import { User, Trash2, Edit2 } from 'lucide-react';
import StarRating from '../ui/StarRating';
import Button from '../ui/Button';

/**
 * ReviewCard component for displaying a single review
 * @param {object} review - Review object with rating, review_text, user, created_at
 * @param {boolean} canEdit - Whether the current user can edit this review
 * @param {function} onEdit - Callback when edit button is clicked
 * @param {function} onDelete - Callback when delete button is clicked
 * @param {string} className - Additional CSS classes
 */
const ReviewCard = ({
  review,
  canEdit = false,
  onEdit,
  onDelete,
  className = ''
}) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 hover:shadow-sm transition-shadow ${className}`}>
      {/* Header: User info and rating */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
              <User className="h-5 w-5 text-gray-500" />
            </div>
          </div>
          <div>
            <p className="font-medium text-gray-900">
              {review.user?.name || 'Anonymous'}
            </p>
            <p className="text-sm text-gray-500">
              {formatDate(review.created_at)}
            </p>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center space-x-2">
          <StarRating rating={review.rating} size="sm" />
        </div>
      </div>

      {/* Review text */}
      {review.review_text && (
        <p className="text-gray-700 text-sm leading-relaxed mb-3">
          {review.review_text}
        </p>
      )}

      {/* Action buttons (if user can edit) */}
      {canEdit && (
        <div className="flex items-center space-x-2 pt-3 border-t border-gray-100">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(review)}
              className="text-blue-600 hover:text-blue-700"
            >
              <Edit2 className="h-4 w-4 mr-1" />
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(review)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewCard;

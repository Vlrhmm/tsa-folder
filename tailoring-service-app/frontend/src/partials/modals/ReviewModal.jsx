import { useState } from 'react';
import { X, Check } from 'lucide-react';
import ReviewForm from '../forms/ReviewForm';
import { reviewService } from '../../services/api';

/**
 * ReviewModal component for creating/editing reviews
 * @param {boolean} isOpen - Whether modal is open
 * @param {function} onClose - Callback when modal is closed
 * @param {object} order - Order object containing order details
 * @param {object} existingReview - Existing review for editing (optional)
 * @param {function} onSuccess - Callback when review is successfully submitted
 */
const ReviewModal = ({
  isOpen,
  onClose,
  order,
  existingReview = null,
  onSuccess
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (reviewData) => {
    setError(null);
    setIsLoading(true);

    try {
      if (existingReview) {
        // Update existing review
        await reviewService.updateReview(existingReview.id, reviewData);
      } else {
        // Create new review
        await reviewService.createReview(order.id, reviewData);
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to submit review. Please try again.');
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setError(null);
      setSuccess(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {existingReview ? 'Edit Review' : 'Write a Review'}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Order for {order.tailor?.name || 'Tailor'}
              </p>
            </div>
            <button
              onClick={handleClose}
              disabled={isLoading}
              className="text-gray-400 hover:text-gray-600 transition-colors disabled:cursor-not-allowed"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Success message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center text-green-800">
                  <Check className="h-5 w-5 mr-2" />
                  <span className="font-medium">
                    Review {existingReview ? 'updated' : 'submitted'} successfully!
                  </span>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800">{error}</p>
              </div>
            )}

            {/* Review form */}
            {!success && (
              <ReviewForm
                initialData={existingReview}
                onSubmit={handleSubmit}
                onCancel={handleClose}
                isLoading={isLoading}
                submitButtonText={existingReview ? 'Update Review' : 'Submit Review'}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;

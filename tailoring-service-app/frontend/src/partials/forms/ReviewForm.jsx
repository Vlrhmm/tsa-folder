import { useState } from 'react';
import StarRatingInput from '../ui/StarRatingInput';
import Button from '../ui/Button';

/**
 * ReviewForm component for creating/editing reviews
 * @param {object} initialData - Initial review data for editing (optional)
 * @param {function} onSubmit - Callback when form is submitted
 * @param {function} onCancel - Callback when cancel button is clicked
 * @param {boolean} isLoading - Whether the form is submitting (default: false)
 * @param {string} submitButtonText - Text for submit button (default: 'Submit Review')
 */
const ReviewForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  isLoading = false,
  submitButtonText = 'Submit Review'
}) => {
  const [rating, setRating] = useState(initialData?.rating || 0);
  const [reviewText, setReviewText] = useState(initialData?.review_text || '');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (reviewText.trim().length > 1000) {
      setError('Review text must be less than 1000 characters');
      return;
    }

    // Call onSubmit with review data
    onSubmit({
      rating,
      reviewText: reviewText.trim() || null
    });
  };

  const characterCount = reviewText.length;
  const characterLimit = 1000;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Rating input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Your Rating *
        </label>
        <StarRatingInput
          value={rating}
          onChange={setRating}
          disabled={isLoading}
        />
      </div>

      {/* Review text input */}
      <div>
        <label htmlFor="review-text" className="block text-sm font-medium text-gray-700 mb-2">
          Your Review (Optional)
        </label>
        <textarea
          id="review-text"
          rows={5}
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          disabled={isLoading}
          placeholder="Share your experience with this tailor..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed resize-none"
          maxLength={characterLimit}
        />
        <div className="flex justify-between items-center mt-2">
          <p className="text-xs text-gray-500">
            Share details about the quality, service, and your overall experience
          </p>
          <span className={`text-xs ${characterCount > characterLimit - 50 ? 'text-orange-600' : 'text-gray-500'}`}>
            {characterCount}/{characterLimit}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isLoading || rating === 0}
        >
          {isLoading ? 'Submitting...' : submitButtonText}
        </Button>
      </div>
    </form>
  );
};

export default ReviewForm;

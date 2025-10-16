import { Star } from 'lucide-react';

/**
 * StarRating component for displaying rating as stars
 * @param {number} rating - Rating value (0-5, can be decimal)
 * @param {number} maxStars - Maximum number of stars (default: 5)
 * @param {string} size - Size of stars: 'sm', 'md', 'lg' (default: 'md')
 * @param {boolean} showValue - Whether to show rating value next to stars (default: false)
 * @param {string} className - Additional CSS classes
 */
const StarRating = ({
  rating = 0,
  maxStars = 5,
  size = 'md',
  showValue = false,
  className = ''
}) => {
  const sizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const starSize = sizes[size] || sizes.md;

  return (
    <div className={`flex items-center ${className}`}>
      <div className="flex items-center">
        {[...Array(maxStars)].map((_, index) => {
          const starValue = index + 1;
          const fillPercentage = Math.min(Math.max(rating - index, 0), 1) * 100;

          return (
            <div key={index} className="relative">
              {/* Background (empty) star */}
              <Star className={`${starSize} text-gray-300`} />

              {/* Filled star with percentage-based clip */}
              {fillPercentage > 0 && (
                <div
                  className="absolute top-0 left-0 overflow-hidden"
                  style={{ width: `${fillPercentage}%` }}
                >
                  <Star className={`${starSize} text-yellow-400 fill-current`} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showValue && (
        <span className="ml-2 text-sm text-gray-600 font-medium">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};

export default StarRating;

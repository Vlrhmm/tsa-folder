import { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * StarRatingInput component for user input
 * @param {number} value - Current rating value (1-5)
 * @param {function} onChange - Callback when rating changes
 * @param {number} maxStars - Maximum number of stars (default: 5)
 * @param {string} size - Size of stars: 'sm', 'md', 'lg' (default: 'lg')
 * @param {boolean} disabled - Whether input is disabled (default: false)
 * @param {string} className - Additional CSS classes
 */
const StarRatingInput = ({
  value = 0,
  onChange,
  maxStars = 5,
  size = 'lg',
  disabled = false,
  className = ''
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8'
  };

  const starSize = sizes[size] || sizes.lg;

  const handleClick = (starValue) => {
    if (!disabled && onChange) {
      onChange(starValue);
    }
  };

  const handleMouseEnter = (starValue) => {
    if (!disabled) {
      setHoverValue(starValue);
    }
  };

  const handleMouseLeave = () => {
    setHoverValue(0);
  };

  const displayValue = hoverValue || value;

  return (
    <div className={`flex items-center ${className}`}>
      {[...Array(maxStars)].map((_, index) => {
        const starValue = index + 1;
        const isFilled = starValue <= displayValue;

        return (
          <button
            key={index}
            type="button"
            onClick={() => handleClick(starValue)}
            onMouseEnter={() => handleMouseEnter(starValue)}
            onMouseLeave={handleMouseLeave}
            disabled={disabled}
            className={`
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:scale-110'}
              transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-1 rounded
            `}
            aria-label={`Rate ${starValue} out of ${maxStars} stars`}
          >
            <Star
              className={`
                ${starSize}
                ${isFilled ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                transition-colors duration-150
              `}
            />
          </button>
        );
      })}

      {value > 0 && (
        <span className="ml-3 text-sm font-medium text-gray-700">
          {value} out of {maxStars}
        </span>
      )}
    </div>
  );
};

export default StarRatingInput;

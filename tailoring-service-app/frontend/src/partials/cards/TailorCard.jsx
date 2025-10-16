import { Scissors, MapPin } from 'lucide-react';
import Button from '../ui/Button';
import StarRating from '../ui/StarRating';

const TailorCard = ({ tailor, onContact, onViewDesigns, onClick }) => {
  // Get rating and review count from tailor data (convert to numbers if needed)
  const rating = parseFloat(tailor.rating || tailor.average_rating) || 0;
  const reviewCount = parseInt(tailor.review_count || tailor.total_reviews || tailor.reviews) || 0;

  return (
    <div
      className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      <div className="h-48 bg-gray-200 relative flex items-center justify-center">
        <Scissors className="h-12 w-12 text-gray-400" />
      </div>

      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{tailor.name}</h3>
          {tailor.price && <span className="text-sm text-gray-600">{tailor.price}</span>}
        </div>

        <div className="flex items-center mb-2">
          <StarRating rating={rating} size="sm" />
          <span className="ml-2 text-sm text-gray-600">
            {rating > 0 ? rating.toFixed(1) : 'No rating'} ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      
      <div className="flex items-center text-sm text-gray-600 mb-3">
        <MapPin className="h-4 w-4 mr-1" />
        {tailor.location}
      </div>
      
      {(tailor.specialties || tailor.tags) && (tailor.specialties?.length > 0 || tailor.tags?.length > 0) && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Specialties:</p>
          <div className="flex flex-wrap gap-1">
            {(tailor.specialties || tailor.tags || []).map((specialty, index) => (
              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                {specialty}
              </span>
            ))}
          </div>
        </div>
      )}
      
      <div className="flex space-x-2">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onContact(tailor);
          }}
          className="flex-1"
          size="sm"
        >
          Contact
        </Button>
        <Button
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            onViewDesigns && onViewDesigns(tailor);
          }}
          size="sm"
        >
          View Designs
        </Button>
      </div>
    </div>
  </div>
  );
};

export default TailorCard;
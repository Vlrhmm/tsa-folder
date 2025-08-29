import { Scissors, Star, MapPin } from 'lucide-react';
import Button from '../ui/Button';

const TailorCard = ({ tailor, onContact, onViewDesigns }) => (
  <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
    <div className="h-48 bg-gray-200 relative flex items-center justify-center">
      <Scissors className="h-12 w-12 text-gray-400" />
    </div>
    
    <div className="p-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-900">{tailor.name}</h3>
        <span className="text-sm text-gray-600">{tailor.price}</span>
      </div>
      
      <div className="flex items-center mb-2">
        <div className="flex items-center">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={`h-4 w-4 ${i < Math.floor(tailor.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
            />
          ))}
        </div>
        <span className="ml-2 text-sm text-gray-600">
          {tailor.rating} ({tailor.reviews} reviews)
        </span>
      </div>
      
      <div className="flex items-center text-sm text-gray-600 mb-3">
        <MapPin className="h-4 w-4 mr-1" />
        {tailor.location}
      </div>
      
      <div className="mb-4">
        <p className="text-sm text-gray-600 mb-2">Specialties:</p>
        <div className="flex flex-wrap gap-1">
          {tailor.specialties.map((specialty, index) => (
            <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {specialty}
            </span>
          ))}
        </div>
      </div>
      
      <div className="flex space-x-2">
        <Button 
          onClick={() => onContact(tailor)}
          className="flex-1"
          size="sm"
        >
          Contact
        </Button>
        <Button 
          variant="secondary"
          onClick={() => onViewDesigns && onViewDesigns(tailor)}
          size="sm"
        >
          View Designs
        </Button>
      </div>
    </div>
  </div>
);

export default TailorCard;
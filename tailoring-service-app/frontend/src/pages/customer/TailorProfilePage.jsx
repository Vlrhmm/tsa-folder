import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Package,
  ArrowLeft,
  Mail,
  Phone,
  Clock,
  Award
} from 'lucide-react';
import { tailorService, reviewService } from '../../services/api';
import ReviewsList from '../../components/ReviewsList';
import StarRating from '../../partials/ui/StarRating';
import Button from '../../partials/ui/Button';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';

const TailorProfilePage = () => {
  const { tailorId } = useParams();
  const navigate = useNavigate();

  const [tailor, setTailor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTailorProfile();
  }, [tailorId]);

  const loadTailorProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await tailorService.getTailor(tailorId);
      setTailor(response.tailor);
    } catch (err) {
      setError('Failed to load tailor profile. Please try again.');
      console.error('Error loading tailor:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleContactTailor = () => {
    // TODO: Implement contact functionality
    // For now, navigate to orders or show contact modal
    navigate('/dashboard');
  };

  // Helper function to render business hours
  const renderBusinessHours = (hours) => {
    if (!hours) return null;

    // If it's a string, render as-is
    if (typeof hours === 'string') {
      return <p className="text-gray-700 whitespace-pre-wrap">{hours}</p>;
    }

    // If it's an object (days of week), format it nicely
    if (typeof hours === 'object' && !Array.isArray(hours)) {
      const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      const displayDays = dayOrder.filter(day => hours[day]);

      if (displayDays.length === 0) return null;

      return (
        <div className="space-y-2">
          {displayDays.map(day => (
            <div key={day} className="flex justify-between items-center">
              <span className="text-gray-600 capitalize font-medium">{day}</span>
              <span className="text-gray-700">{hours[day]}</span>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  if (!tailor) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-gray-600">Tailor not found.</p>
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Back button */}
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Tailors
      </Button>

      {/* Header Section */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Profile Image */}
          <div className="flex-shrink-0">
            {tailor.profile_image_url ? (
              <img
                src={tailor.profile_image_url}
                alt={tailor.business_name || tailor.name}
                className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-primary-100 flex items-center justify-center border-4 border-gray-200">
                <span className="text-4xl font-bold text-primary-600">
                  {(tailor.business_name || tailor.name).charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Tailor Info */}
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {tailor.business_name || tailor.name}
                </h1>
                {tailor.business_name && (
                  <p className="text-lg text-gray-600 mb-2">{tailor.name}</p>
                )}

                {/* Rating Badge */}
                {tailor.rating && (
                  <div className="flex items-center space-x-2 mb-3">
                    <StarRating rating={parseFloat(tailor.rating)} size="lg" />
                    <span className="text-2xl font-bold text-gray-900">
                      {tailor.rating}
                    </span>
                    <span className="text-gray-600">
                      ({tailor.review_count} {tailor.review_count === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                )}
              </div>

              {/* Contact Button */}
              <Button
                variant="primary"
                size="lg"
                onClick={handleContactTailor}
                className="mt-4 md:mt-0"
              >
                <Mail className="h-5 w-5 mr-2" />
                Contact Tailor
              </Button>
            </div>

            {/* Quick Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
              {tailor.location && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <span>{tailor.location}</span>
                </div>
              )}

              {tailor.years_of_experience && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <Award className="h-5 w-5 text-gray-400" />
                  <span>{tailor.years_of_experience} years experience</span>
                </div>
              )}

              {tailor.completed_orders_count !== undefined && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <Package className="h-5 w-5 text-gray-400" />
                  <span>{tailor.completed_orders_count} completed orders</span>
                </div>
              )}

              {tailor.member_since && (
                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span>Member since {new Date(tailor.member_since).getFullYear()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Specialty Tags */}
        {tailor.tags && tailor.tags.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Specialties</h3>
            <div className="flex flex-wrap gap-2">
              {tailor.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bio Section */}
      {tailor.bio && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">About</h2>
          <p className="text-gray-700 whitespace-pre-wrap">{tailor.bio}</p>
        </div>
      )}

      {/* Contact & Business Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Contact Information */}
        {(tailor.contact_phone || tailor.address) && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
            <div className="space-y-3">
              {tailor.contact_phone && (
                <div className="flex items-center space-x-3 text-gray-700">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <span>{tailor.contact_phone}</span>
                </div>
              )}
              {tailor.address && (
                <div className="flex items-start space-x-3 text-gray-700">
                  <MapPin className="h-5 w-5 text-gray-400 mt-1" />
                  <span>{tailor.address}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Business Hours */}
        {tailor.business_hours && renderBusinessHours(tailor.business_hours) && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Business Hours
            </h2>
            {renderBusinessHours(tailor.business_hours)}
          </div>
        )}
      </div>

      {/* Portfolio Section */}
      {tailor.portfolio_images && tailor.portfolio_images.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Portfolio</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {tailor.portfolio_images.map((image) => (
              <div
                key={image.id}
                className="aspect-square rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow"
              >
                <img
                  src={image.image_url}
                  alt={image.title || 'Portfolio image'}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Reviews</h2>
        <ReviewsList
          tailorId={tailorId}
          fetchReviews={(page) => reviewService.getTailorReviews(tailorId, page)}
          currentUserId={null}
        />
      </div>
    </div>
  );
};

export default TailorProfilePage;

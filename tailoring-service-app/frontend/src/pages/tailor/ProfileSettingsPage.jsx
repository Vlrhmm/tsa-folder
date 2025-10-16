import { useState, useEffect } from 'react';
import { User, Building, MapPin, Phone, Briefcase, Image as ImageIcon, Save, X } from 'lucide-react';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import Button from '../../partials/ui/Button';
import TagInput from '../../partials/ui/TagInput';
import ImageUpload from '../../partials/ui/ImageUpload';
import BusinessHoursEditor from '../../partials/ui/BusinessHoursEditor';
import { profileService } from '../../services/api';

const ProfileSettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [profile, setProfile] = useState(null);

  // Form state
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState(0);
  const [tags, setTags] = useState([]);
  const [businessHours, setBusinessHours] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [portfolioImages, setPortfolioImages] = useState([]);

  // Fetch profile data
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await profileService.getProfile();
      setProfile(data);

      // Populate form fields
      setBusinessName(data.business_name || '');
      setBio(data.bio || '');
      setLocation(data.location || '');
      setAddress(data.address || '');
      setContactPhone(data.contact_phone || '');
      setYearsOfExperience(data.years_of_experience || 0);
      setTags(data.tags || []);
      setBusinessHours(data.business_hours || {});
      setProfileImage(data.profile_image_url || null);
      // Try both camelCase and snake_case for portfolio images
      setPortfolioImages(data.portfolioImages || data.portfolio_images || []);
    } catch (err) {
      setError('Failed to load profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const profileData = {
        businessName,
        bio,
        location,
        address,
        contactPhone,
        yearsOfExperience: parseInt(yearsOfExperience),
        tags,
        businessHours
      };

      await profileService.updateProfile(profileData);
      setSuccess('Profile updated successfully!');

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleProfileImageUpload = async (file) => {
    try {
      const response = await profileService.uploadProfileImage(file);
      // Use the image_url from the response (backend now returns full URL)
      setProfileImage(response.profile_image_url || `/storage/${response.profile_image}`);
      setSuccess('Profile image uploaded successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      throw new Error(err.message || 'Failed to upload profile image');
    }
  };

  const handleProfileImageRemove = async () => {
    setProfileImage(null);
  };

  const handlePortfolioImageUpload = async (file) => {
    try {
      const response = await profileService.uploadPortfolioImage(file);
      setPortfolioImages([...portfolioImages, response.portfolio_image]);
      setSuccess('Portfolio image added successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      throw new Error(err.message || 'Failed to upload portfolio image');
    }
  };

  const handlePortfolioImageDelete = async (imageId) => {
    if (!confirm('Are you sure you want to delete this portfolio image?')) return;

    try {
      await profileService.deletePortfolioImage(imageId);
      setPortfolioImages(portfolioImages.filter(img => img.id !== imageId));
      setSuccess('Portfolio image deleted successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to delete portfolio image');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
        <span className="ml-3 text-gray-600">Loading profile...</span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-1">Manage your business information and portfolio</p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600 font-medium">{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Profile Image Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <User className="h-5 w-5 text-blue-600" />
          Profile Image
        </h2>
        <ImageUpload
          currentImage={profileImage}
          onUpload={handleProfileImageUpload}
          onRemove={handleProfileImageRemove}
          label="Upload Profile Picture"
          helpText="Click to upload or drag and drop (max 2MB)"
          maxSize={2048}
        />
      </div>

      {/* Business Information Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Building className="h-5 w-5 text-blue-600" />
          Business Information
        </h2>
        <div className="space-y-4">
          {/* Business Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g., Elegant Tailoring"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              About Your Business
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell customers about your expertise, specialties, and what makes your work unique..."
              rows={4}
              maxLength={2000}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {bio.length}/2000 characters
            </p>
          </div>

          {/* Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline h-4 w-4 mr-1" />
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., New York, NY"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="inline h-4 w-4 mr-1" />
                Contact Phone
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="e.g., +1 (555) 123-4567"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your full business address..."
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>
        </div>
      </div>

      {/* Experience & Specialties Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-blue-600" />
          Experience & Specialties
        </h2>
        <div className="space-y-4">
          {/* Years of Experience */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Years of Experience
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={yearsOfExperience}
              onChange={(e) => setYearsOfExperience(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Specialty Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Specialties
            </label>
            <TagInput
              tags={tags}
              onChange={setTags}
              placeholder="Add a specialty tag..."
              maxTags={10}
            />
          </div>
        </div>
      </div>

      {/* Business Hours Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Business Hours
        </h2>
        <BusinessHoursEditor
          businessHours={businessHours}
          onChange={setBusinessHours}
        />
      </div>

      {/* Portfolio Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-blue-600" />
          Portfolio Images
        </h2>

        {/* Portfolio Grid */}
        {portfolioImages.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
            {portfolioImages.map((image) => (
              <div key={image.id} className="relative group">
                <img
                  src={image.image_url}
                  alt={image.title || 'Portfolio image'}
                  className="w-full h-40 object-cover rounded-lg border-2 border-gray-200"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all rounded-lg flex items-center justify-center">
                  <button
                    onClick={() => handlePortfolioImageDelete(image.id)}
                    className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-all"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {image.title && (
                  <p className="text-xs text-gray-600 mt-1 truncate">{image.title}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Upload New Portfolio Image */}
        {portfolioImages.length < 20 && (
          <ImageUpload
            onUpload={handlePortfolioImageUpload}
            label={portfolioImages.length === 0 ? "Upload Portfolio Images" : "Add More Images"}
            helpText="Click to upload or drag and drop (max 5MB, up to 20 images)"
            maxSize={5120}
            showPreview={false}
          />
        )}

        {portfolioImages.length >= 20 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              You've reached the maximum limit of 20 portfolio images. Delete some images to add new ones.
            </p>
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3 sticky bottom-0 bg-gray-50 p-4 -mx-4 border-t">
        <Button
          variant="secondary"
          onClick={fetchProfile}
          disabled={saving}
        >
          Reset
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2"
        >
          {saving ? (
            <>
              <LoadingSpinner className="h-4 w-4" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;

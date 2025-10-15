import { useState, useEffect } from 'react';
import { X, Star, MapPin, Calendar, DollarSign, Scissors, Phone } from 'lucide-react';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import { tailors as mockTailors } from '../../data/sampleData';

const TailorSelectionModal = ({
  isOpen,
  onClose,
  onSelectTailor,
  customizationId,
  customizationName
}) => {
  const [selectedTailor, setSelectedTailor] = useState(null);
  const [tailors, setTailors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      // TODO: Replace with API call when backend tailor endpoint is ready
      // For now, use mock data
      setTimeout(() => {
        setTailors(mockTailors);
        setLoading(false);
      }, 500);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (!selectedTailor) {
      alert('Please select a tailor');
      return;
    }

    // TEMPORARY: Mock tailor_id as 1 for testing until backend tailor endpoint is ready
    // The backend expects a valid tailor user_id, so we hardcode 1 which should be john@tailor.com
    onSelectTailor({
      tailorId: 1, // Using mock ID 1 instead of selectedTailor.id
      customizationId,
      notes,
      dueDate: dueDate || null
    });
  };

  const handleClose = () => {
    setSelectedTailor(null);
    setNotes('');
    setDueDate('');
    onClose();
  };

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Submit to Tailor</h2>
            <p className="text-sm text-gray-600 mt-1">
              Select a tailor for: <span className="font-medium">{customizationName}</span>
            </p>
          </div>
          <button
            className="text-gray-400 hover:text-gray-600 text-2xl font-light"
            onClick={handleClose}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <LoadingSpinner />
              <span className="ml-3 text-gray-600">Loading tailors...</span>
            </div>
          ) : (
            <>
              {/* Tailor Selection */}
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Choose a Tailor</h3>
                <div className="space-y-4">
                  {tailors.map((tailor) => (
                    <button
                      key={tailor.id}
                      onClick={() => setSelectedTailor(tailor)}
                      className={`w-full border-2 rounded-lg text-left transition-all duration-200 hover:shadow-md overflow-hidden ${
                        selectedTailor?.id === tailor.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex">
                        {/* Tailor Image/Icon Section */}
                        <div className={`w-32 flex-shrink-0 flex items-center justify-center ${
                          selectedTailor?.id === tailor.id ? 'bg-blue-100' : 'bg-gray-100'
                        }`}>
                          <Scissors className={`h-12 w-12 ${
                            selectedTailor?.id === tailor.id ? 'text-blue-500' : 'text-gray-400'
                          }`} />
                        </div>

                        {/* Tailor Details Section */}
                        <div className="flex-1 p-4 relative">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-900 text-lg">
                              {tailor.name}
                            </h4>
                            {selectedTailor?.id === tailor.id && (
                              <div className="h-6 w-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 ml-2">
                                <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                          </div>

                          {/* Star Rating */}
                          <div className="flex items-center mb-2">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < Math.floor(tailor.rating)
                                      ? 'text-yellow-400 fill-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="ml-2 text-sm text-gray-600 font-medium">
                              {tailor.rating} ({tailor.reviews} reviews)
                            </span>
                          </div>

                          {/* Location and Contact */}
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span>{tailor.location}</span>
                            </div>
                            {tailor.phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="h-4 w-4" />
                                <span>{tailor.phone}</span>
                              </div>
                            )}
                          </div>

                          {/* Specialties */}
                          <div className="mb-2">
                            <div className="flex flex-wrap gap-1">
                              {tailor.specialties.map((specialty, idx) => (
                                <span
                                  key={idx}
                                  className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full"
                                >
                                  {specialty}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Experience and Price Range */}
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">
                              <span className="font-medium">Experience:</span> {tailor.experience}
                            </span>
                            <span className="text-gray-900 font-semibold">
                              {tailor.price}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Order Details */}
              {selectedTailor && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Order Details</h3>

                  {/* Preferred Due Date */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      Preferred Due Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      min={getTodayDate()}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      The tailor will confirm the final due date after reviewing your order
                    </p>
                  </div>

                  {/* Additional Notes */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                      placeholder="Add any special requests or details for the tailor..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  {/* Info Box */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <DollarSign className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-900">
                        <p className="font-medium mb-1">Price will be quoted by the tailor</p>
                        <p>
                          After submitting, the tailor will review your customization and provide a price quote.
                          You'll have the opportunity to approve or discuss the quote before the work begins.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Button
            variant="secondary"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedTailor || loading}
          >
            Submit to Tailor
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TailorSelectionModal;

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import CustomizationCard from '../../partials/cards/CustomizationCard';
import Button from '../../partials/ui/Button';
import LoadingSpinner from '../../partials/ui/LoadingSpinner';
import TailorSelectionModal from '../../partials/modals/TailorSelectionModal';
import { customizationService, transformBackendCustomization, orderService } from '../../services/api';

const CustomizationsPage = ({ onCreateNew, onEdit, onView, onDelete }) => {
  const [filter, setFilter] = useState('all');
  const [customizations, setCustomizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tailorModalOpen, setTailorModalOpen] = useState(false);
  const [selectedCustomization, setSelectedCustomization] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Fetch customizations on component mount
  useEffect(() => {
    fetchCustomizations();
  }, []);

  const fetchCustomizations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch from API with optional filter
      const filters = filter !== 'all' ? { status: filter } : {};
      const response = await customizationService.getCustomizations(filters);
      
      // Transform backend data to frontend format
      const transformedData = response.map(transformBackendCustomization);
      setCustomizations(transformedData);
    } catch (err) {
      setError('Failed to load customizations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Refetch when filter changes
  useEffect(() => {
    if (!loading) {
      fetchCustomizations();
    }
  }, [filter]);

  const filteredCustomizations = customizations.filter(custom => {
    if (filter === 'all') return true;
    return custom.status === filter;
  });

  // Handle delete with API call
  const handleDelete = async (customizationId) => {
    if (window.confirm('Are you sure you want to delete this customization?')) {
      try {
        await customizationService.deleteCustomization(customizationId);
        setCustomizations(prev => prev.filter(c => c.id !== customizationId));
        if (onDelete) onDelete(customizationId);
      } catch (err) {
        setError('Failed to delete customization. Please try again.');
      }
    }
  };

  // Handle submit to tailor
  const handleSubmitToTailor = (customization) => {
    setSelectedCustomization(customization);
    setTailorModalOpen(true);
  };

  // Handle tailor selection and order creation
  const handleTailorSelection = async (orderData) => {
    try {
      setSubmittingOrder(true);
      setError(null);

      // Create the order
      await orderService.createOrder(orderData);

      // Close modal
      setTailorModalOpen(false);
      setSelectedCustomization(null);

      // Show success message
      alert('Order submitted successfully! The tailor will review your customization and provide a quote.');

      // Optionally refresh customizations to update status
      fetchCustomizations();
    } catch (err) {
      setError('Failed to submit order. Please try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Customizations</h1>
          <p className="text-gray-600 mt-1">Design and manage your custom outfits</p>
        </div>
        <Button onClick={onCreateNew} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create New Design
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'all', label: 'All' },
          { key: 'draft', label: 'Drafts' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
              filter === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => {
              setError(null);
              fetchCustomizations();
            }}
            className="text-red-700 hover:text-red-800 font-medium mt-2"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner />
          <span className="ml-3 text-gray-600">Loading your customizations...</span>
        </div>
      ) : (
        <>
          {/* Customizations Grid */}
          {filteredCustomizations.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Plus className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No customizations found</h3>
              <p className="text-gray-600 mb-4">
                {filter === 'all' 
                  ? "You haven't created any customizations yet." 
                  : `No ${filter.replace('_', ' ')} customizations found.`
                }
              </p>
              <Button onClick={onCreateNew}>
                Create Your First Design
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCustomizations.map((customization) => (
                <CustomizationCard
                  key={customization.id}
                  customization={customization}
                  onView={onView}
                  onEdit={onEdit}
                  onDelete={handleDelete}
                  onSubmitToTailor={handleSubmitToTailor}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Tailor Selection Modal */}
      {!submittingOrder && (
        <TailorSelectionModal
          isOpen={tailorModalOpen}
          onClose={() => {
            setTailorModalOpen(false);
            setSelectedCustomization(null);
          }}
          onSelectTailor={handleTailorSelection}
          customizationId={selectedCustomization?.id}
          customizationName={selectedCustomization?.name}
        />
      )}

      {/* Submitting Order Overlay */}
      {submittingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 flex items-center gap-3">
            <LoadingSpinner />
            <span className="text-gray-900">Submitting order...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomizationsPage;
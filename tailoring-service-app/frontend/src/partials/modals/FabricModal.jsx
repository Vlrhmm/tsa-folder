import { useState } from 'react';
import { Upload } from 'lucide-react';
import { fabricData } from '../../data/fabricData';
import CustomFabricForm from './CustomFabricForm';

const FabricModal = ({ 
  isOpen, 
  onClose, 
  currentFabric, 
  onFabricSelect 
}) => {
  const [showCustomForm, setShowCustomForm] = useState(false);

  if (!isOpen) return null;

  const handleFabricSelection = (fabric) => {
    onFabricSelect(fabric);
    onClose();
  };

  const handleCustomFabricSave = (customFabric) => {
    onFabricSelect(customFabric);
    setShowCustomForm(false);
    onClose();
  };

  const handleCustomFabricCancel = () => {
    setShowCustomForm(false);
  };

  const handleModalClose = () => {
    setShowCustomForm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Select Fabric</h2>
          <button
            className="text-gray-400 hover:text-gray-600 text-3xl font-light min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2"
            onClick={handleModalClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {!showCustomForm ? (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h3 className="text-base sm:text-lg font-medium text-gray-900">Choose from our collection</h3>
                <button
                  onClick={() => setShowCustomForm(true)}
                  className="w-full sm:w-auto min-h-[44px] px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors flex items-center justify-center gap-2 touch-manipulation"
                >
                  <Upload className="w-4 h-4" />
                  <span className="text-sm sm:text-base">Upload Custom Fabric</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {fabricData.fabrics.map((fabric, index) => (
                  <button
                    key={index}
                    className={`p-4 sm:p-5 border-2 rounded-lg text-left transition-all duration-200 hover:shadow-md active:scale-[0.98] touch-manipulation min-h-[200px] ${
                      currentFabric?.name === fabric.name
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleFabricSelection(fabric)}
                  >
                    <img
                      className="w-full h-36 sm:h-32 object-cover rounded-lg mb-3 pointer-events-none"
                      src={fabric.image_link}
                      alt={fabric.name}
                      draggable="false"
                    />
                    <div className="font-semibold text-gray-900 mb-2 text-base">{fabric.name}</div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {fabric.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="bg-gray-100 text-gray-600 text-xs font-medium px-2.5 py-1.5 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="text-sm text-gray-600 line-clamp-2">{fabric.description}</div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <CustomFabricForm
              onSave={handleCustomFabricSave}
              onCancel={handleCustomFabricCancel}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default FabricModal;
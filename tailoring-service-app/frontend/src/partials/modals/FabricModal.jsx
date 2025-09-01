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
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Select Fabric</h2>
          <button 
            className="text-gray-400 hover:text-gray-600 text-2xl font-light"
            onClick={handleModalClose}
          >
            ×
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          {!showCustomForm ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Choose from our collection</h3>
                <button
                  onClick={() => setShowCustomForm(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Upload Custom Fabric
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {fabricData.fabrics.map((fabric, index) => (
                  <button
                    key={index}
                    className={`p-4 border-2 rounded-lg text-left transition-all duration-200 hover:shadow-md ${
                      currentFabric?.name === fabric.name 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => handleFabricSelection(fabric)}
                  >
                    <img 
                      className="w-full h-32 object-cover rounded-lg mb-3" 
                      src={fabric.image_link} 
                      alt={fabric.name} 
                    />
                    <div className="font-semibold text-gray-900 mb-1">{fabric.name}</div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {fabric.tags.map((tag, i) => (
                        <span 
                          key={i} 
                          className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="text-sm text-gray-600">{fabric.description}</div>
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
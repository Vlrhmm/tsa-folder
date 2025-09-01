import { useState } from 'react';
import { Upload } from 'lucide-react';
import FormField from '../ui/FormField';
import FileUploadZone from '../ui/FileUploadZone';

const CustomFabricForm = ({ onSave, onCancel }) => {
  const [fabricData, setFabricData] = useState({
    name: '',
    description: '',
    image: null,
    imagePreview: null
  });

  const handleImageUpload = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFabricData(prev => ({
          ...prev,
          image: file,
          imagePreview: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (fabricData.name && fabricData.image) {
      const customFabric = {
        name: fabricData.name,
        description: fabricData.description || `Custom fabric: ${fabricData.name}`,
        tags: ['Custom', 'User Upload'],
        image_link: fabricData.imagePreview,
        isCustom: true
      };
      
      onSave(customFabric);
    }
  };

  const handleCancel = () => {
    setFabricData({
      name: '',
      description: '',
      image: null,
      imagePreview: null
    });
    onCancel();
  };

  const isValid = fabricData.name && fabricData.image;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Upload Custom Fabric</h3>
        <button
          onClick={handleCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          ← Back to Collection
        </button>
      </div>
      
      <div className="space-y-6">
        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fabric Image *
          </label>
          <FileUploadZone
            onFileSelect={handleImageUpload}
            className="cursor-pointer"
          >
            {fabricData.imagePreview ? (
              <div className="text-center">
                <img 
                  src={fabricData.imagePreview} 
                  alt="Preview" 
                  className="w-32 h-32 object-cover rounded-lg mx-auto mb-2"
                />
                <p className="text-sm text-gray-600">Click to change image</p>
              </div>
            ) : (
              <div className="text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Click to upload fabric image</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
              </div>
            )}
          </FileUploadZone>
        </div>

        {/* Fabric Name */}
        <FormField
          label="Fabric Name"
          value={fabricData.name}
          onChange={(value) => setFabricData(prev => ({...prev, name: value}))}
          placeholder="e.g., Vintage Lace, Custom Silk..."
          required
        />

        {/* Fabric Description */}
        <FormField
          label="Description (Optional)"
          type="textarea"
          value={fabricData.description}
          onChange={(value) => setFabricData(prev => ({...prev, description: value}))}
          placeholder="Describe the fabric texture, color, or any special properties..."
          rows={3}
        />

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={!isValid}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Use This Fabric
          </button>
          <button
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomFabricForm;
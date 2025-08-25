import { useState, useEffect } from 'react';
import { ArrowLeft, Upload, Save, ShoppingBag } from 'lucide-react';
import { OUTFIT_CUSTOMIZATION_CONFIG } from '../data/sampleData';

const CreateCustomization = ({ onBack, onSave, existingCustomization = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    outfitType: 'dress',
    sleeves: 'cap',
    neckline: 'v-neck',
    corset: 'boned',
    color: '#1e40af',
    measurements: {},
    fabricType: 'silk',
    notes: '',
    inspirationImage: null
  });

  const [customUploads, setCustomUploads] = useState({
    sleeves: null,
    neckline: null,
    inspiration: null
  });

  useEffect(() => {
    if (existingCustomization) {
      setFormData({
        name: existingCustomization.name,
        outfitType: existingCustomization.configuration.outfitType,
        sleeves: existingCustomization.configuration.sleeves || 'cap',
        neckline: existingCustomization.configuration.neckline || 'v-neck',
        corset: existingCustomization.configuration.corset || 'boned',
        color: existingCustomization.configuration.color || '#1e40af',
        measurements: existingCustomization.configuration.measurements || {},
        fabricType: existingCustomization.configuration.fabricType || 'silk',
        notes: existingCustomization.configuration.notes || '',
        inspirationImage: null
      });
    }
  }, [existingCustomization]);

  useEffect(() => {
    const config = OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType];
    const newMeasurements = {};
    config.measurements.forEach(measurement => {
      newMeasurements[measurement.key] = formData.measurements[measurement.key] || '';
    });
    setFormData(prev => ({ ...prev, measurements: newMeasurements }));
  }, [formData.outfitType]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMeasurementChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      measurements: { ...prev.measurements, [key]: value }
    }));
  };

  const handleFileUpload = (type, event) => {
    const file = event.target.files[0];
    if (file) {
      setCustomUploads(prev => ({ ...prev, [type]: file }));
    }
  };

  const handleSave = () => {
    const customizationData = {
      id: existingCustomization?.id || Date.now(),
      name: formData.name || `${OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType].label} Design`,
      outfitType: formData.outfitType,
      status: existingCustomization?.status || 'draft',
      createdDate: existingCustomization?.createdDate || new Date().toISOString().split('T')[0],
      lastModified: new Date().toISOString().split('T')[0],
      configuration: {
        outfitType: formData.outfitType,
        sleeves: formData.sleeves,
        neckline: formData.neckline,
        corset: formData.corset,
        color: formData.color,
        measurements: formData.measurements,
        fabricType: formData.fabricType,
        notes: formData.notes
      }
    };

    onSave?.(customizationData);
  };

  const currentConfig = OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType];

  const outfitTypes = [
    { id: 'dress', label: 'Dress', icon: '👗' },
    { id: 'blouse', label: 'Blouse', icon: '👚' },
    { id: 'skirt', label: 'Skirt', icon: '👗' },
    { id: 'trousers', label: 'Trousers', icon: '👖' }
  ];

  const sleeveOptions = [
    { id: 'cap', label: 'Cap Sleeve', image: '👔' },
    { id: 'long', label: 'Long Sleeve', image: '👕' },
    { id: 'short', label: 'Short Sleeve', image: '👚' },
    { id: 'bell', label: 'Bell Sleeve', image: '👘' }
  ];

  const necklineOptions = [
    { id: 'v-neck', label: 'V-Neck', image: '✌️' },
    { id: 'round', label: 'Round Neck', image: '⭕' },
    { id: 'sweetheart', label: 'Sweetheart', image: '💖' },
    { id: 'boat', label: 'Boat Neck', image: '🚢' }
  ];

  const corsetOptions = [
    { id: 'boned', label: 'Boned' },
    { id: 'overbust', label: 'Overbust' },
    { id: 'underbust', label: 'Underbust' },
    { id: 'other', label: 'Other (Upload Image)' }
  ];

  const availableColors = [
    '#1e40af', '#f97316', '#10b981', '#3b82f6',
    '#f59e0b', '#8b5cf6', '#ef4444', '#6b7280'
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </button>
              <h1 className="xg:text-2xl font-bold text-gray-900">
                Design Your Custom Outfit
              </h1>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                Save Design
              </button>
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <ShoppingBag className="h-4 w-4" />
                Proceed to Order
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar - Navigation placeholder */}
          <div className="hidden lg:block">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Design Steps</h3>
              <div className="space-y-3">
                {currentConfig.sections.map((section, index) => (
                  <div key={section} className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-medium">
                      {index + 1}
                    </div>
                    {section.charAt(0).toUpperCase() + section.slice(1)}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Design Name */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Design Name</h3>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter a name for your design..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Outfit Type Selection */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose Your Outfit Type</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {outfitTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => handleInputChange('outfitType', type.id)}
                    className={`p-4 border-2 rounded-lg text-center transition-all duration-200 ${
                      formData.outfitType === type.id
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-2">{type.icon}</div>
                    <div className="font-medium">{type.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sleeve Style - Conditionally rendered */}
            {currentConfig.sections.includes('sleeves') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sleeve Style</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {sleeveOptions.map((sleeve) => (
                    <button
                      key={sleeve.id}
                      onClick={() => handleInputChange('sleeves', sleeve.id)}
                      className={`p-4 border-2 rounded-lg text-center transition-all duration-200 ${
                        formData.sleeves === sleeve.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-2">{sleeve.image}</div>
                      <div className="font-medium text-sm">{sleeve.label}</div>
                    </button>
                  ))}
                  <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-400 transition-colors">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <div className="font-medium text-sm text-gray-600">Upload Custom</div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('sleeves', e)}
                      className="hidden"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* Neckline - Conditionally rendered */}
            {currentConfig.sections.includes('neckline') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Neckline</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {necklineOptions.map((neckline) => (
                    <button
                      key={neckline.id}
                      onClick={() => handleInputChange('neckline', neckline.id)}
                      className={`p-4 border-2 rounded-lg text-center transition-all duration-200 ${
                        formData.neckline === neckline.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-2">{neckline.image}</div>
                      <div className="font-medium text-sm">{neckline.label}</div>
                    </button>
                  ))}
                  <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-400 transition-colors">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <div className="font-medium text-sm text-gray-600">Upload Custom</div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('neckline', e)}
                      className="hidden"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* Corset Style - Conditionally rendered */}
            {currentConfig.sections.includes('corset') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Corset Style</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {corsetOptions.map((corset) => (
                    <label key={corset.id} className="flex items-center">
                      <input
                        type="radio"
                        name="corset"
                        value={corset.id}
                        checked={formData.corset === corset.id}
                        onChange={(e) => handleInputChange('corset', e.target.value)}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">{corset.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Available Colors */}
            {currentConfig.sections.includes('colors') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Colors</h3>
                <div className="flex gap-3">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => handleInputChange('color', color)}
                      className={`w-12 h-12 rounded-full border-2 transition-all duration-200 ${
                        formData.color === color
                          ? 'border-gray-800 scale-110'
                          : 'border-gray-200 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom Color
                  </label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => handleInputChange('color', e.target.value)}
                    className="w-16 h-10 border border-gray-300 rounded"
                  />
                </div>
              </div>
            )}

            {/* Measurements */}
            {currentConfig.sections.includes('measurements') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Measurements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentConfig.measurements.map((measurement) => (
                    <div key={measurement.key}>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {measurement.label}
                      </label>
                      <input
                        type="text"
                        value={formData.measurements[measurement.key] || ''}
                        onChange={(e) => handleMeasurementChange(measurement.key, e.target.value)}
                        placeholder={measurement.placeholder}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fabric Type */}
            {currentConfig.sections.includes('fabric') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Fabric Type</h3>
                <div className="mb-4">
                  <select
                    value={formData.fabricType}
                    onChange={(e) => handleInputChange('fabricType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="silk">Silk</option>
                    <option value="cotton">Cotton</option>
                    <option value="wool">Wool</option>
                    <option value="linen">Linen</option>
                    <option value="polyester">Polyester</option>
                    <option value="chiffon">Chiffon</option>
                    <option value="satin">Satin</option>
                  </select>
                </div>
                <div className="h-32 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-lg"></div>
              </div>
            )}

            {/* Notes & Inspiration */}
            {currentConfig.sections.includes('notes') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes & Inspiration</h3>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Add specific details or special requests for your design..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                />
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">
                    Upload an image that captures the overall aesthetic or mood you're aiming for
                  </p>
                  <button className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Upload Inspiration Image
                  </button>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload('inspiration', e)}
                    className="hidden"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCustomization;
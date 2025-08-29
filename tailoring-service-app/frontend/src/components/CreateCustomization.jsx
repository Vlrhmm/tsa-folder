import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Upload, Save, ShoppingBag } from 'lucide-react';
import { OUTFIT_CUSTOMIZATION_CONFIG } from '../data/sampleData';
import { fabricData } from '../data/fabricData';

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
    inspiration: []
  });
  
  const [currentFabric, setCurrentFabric] = useState(fabricData.fabrics[2]); // Default to Silk
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const inspirationFileInputRef = useRef(null);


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
    if (type === 'inspiration') {
      const files = Array.from(event.target.files);
      if (files.length > 0) {
        // Filter files by size (max 5MB per image) and type
        const validFiles = files.filter(file => {
          const maxSize = 5 * 1024 * 1024; // 5MB
          if (file.size > maxSize) {
            alert(`File ${file.name} is too large. Maximum size is 5MB.`);
            return false;
          }
          if (!file.type.startsWith('image/')) {
            alert(`File ${file.name} is not a valid image.`);
            return false;
          }
          return true;
        });

        if (validFiles.length > 0) {
          // Add new files to existing array, with a limit of 10 total images
          setCustomUploads(prev => {
            const currentImages = prev.inspiration || [];
            const availableSlots = 10 - currentImages.length;
            const filesToAdd = validFiles.slice(0, availableSlots);
            
            if (validFiles.length > availableSlots && availableSlots > 0) {
              alert(`Only ${availableSlots} more images can be added. Total limit is 10 images.`);
            } else if (availableSlots === 0) {
              alert('Maximum of 10 images allowed. Please remove some images first.');
              return prev;
            }

            return {
              ...prev,
              inspiration: [...currentImages, ...filesToAdd]
            };
          });
        }
      }
    } else {
      const file = event.target.files[0];
      if (file) {
        setCustomUploads(prev => ({ ...prev, [type]: file }));
      }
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
        notes: formData.notes,
        inspirationImages: customUploads.inspiration && customUploads.inspiration.length > 0 
          ? customUploads.inspiration.map(image => ({
              name: image.name,
              size: image.size,
              type: image.type,
              lastModified: image.lastModified
            }))
          : []
      },
      customUploads: customUploads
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
  
  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleFabricSelection = (fabric) => {
    setCurrentFabric(fabric);
    closeModal();
  };

  const triggerInspirationUpload = () => {
    inspirationFileInputRef.current?.click();
  };

  const removeInspirationImage = (indexToRemove) => {
    setCustomUploads(prev => ({
      ...prev,
      inspiration: prev.inspiration.filter((_, index) => index !== indexToRemove)
    }));
  };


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
                  {/* <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-400 transition-colors">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <div className="font-medium text-sm text-gray-600">Upload Custom</div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('sleeves', e)}
                      className="hidden"
                    />
                  </button> */}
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
                  {/* <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-gray-400 transition-colors">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <div className="font-medium text-sm text-gray-600">Upload Custom</div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload('neckline', e)}
                      className="hidden"
                    />
                  </button> */}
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
            {/* {currentConfig.sections.includes('colors') && (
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
            )} */}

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
              <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-md max-w-lg mx-auto md:max-w-xl lg:max-w-2xl">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-gray-800">Selected Fabric</h3>
                <button
                  className="text-blue-600 text-sm underline px-2 py-1 rounded-md transition-colors duration-200 hover:bg-blue-50"
                  onClick={openModal}
                >
                  Change
                </button>
              </div>
        
              <div className="flex gap-4 mb-5 flex-col items-center text-center sm:flex-row sm:text-left sm:items-start">
                <img
                  id="fabric-image"
                  className="w-full sm:w-20 h-auto sm:h-16 rounded-lg object-cover border border-gray-200"
                  src={currentFabric.image_link}
                  alt={currentFabric.name}
                />
                <div className="flex-1">
                  <div id="fabric-name" className="text-xl font-semibold text-gray-800 mb-1">{currentFabric.name}</div>
                  <div id="fabric-price" className="text-lg text-blue-600 font-medium mb-2">
                    ${currentFabric.dummy_price_per_yard.toFixed(2)} per yard
                  </div>
                  <div id="fabric-tags" className="flex flex-wrap gap-2 justify-center sm:justify-start">
                    {currentFabric.tags.map((tag, index) => (
                      <span key={index} className="bg-gray-200 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
        
              <div className="bg-gray-50 border-l-4 border-blue-600 rounded-lg p-4">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Description</div>
                <div id="fabric-description" className="text-sm leading-relaxed text-gray-700">
                  {currentFabric.description}
                </div>
              </div>
        
              {isModalOpen && (
                <div className="fixed inset-0 bg-white/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between p-6 pb-0 border-b border-gray-200">
                      <h2 className="text-2xl font-semibold text-gray-800">Select Fabric</h2>
                      <button className="text-gray-500 text-3xl font-thin p-2 rounded-full hover:bg-gray-100" onClick={closeModal}>&times;</button>
                    </div>
                    <div className="p-6 overflow-y-auto flex-1">
                      <div id="fabric-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {fabricData.fabrics.map((fabric, index) => (
                          <div
                            key={index}
                            className={`border-2 border-gray-200 rounded-xl p-4 cursor-pointer transition-all duration-300 transform hover:border-blue-500 hover:shadow-lg hover:-translate-y-0.5 ${currentFabric.name === fabric.name ? 'border-blue-500 bg-blue-50' : ''}`}
                            onClick={() => handleFabricSelection(fabric)}
                          >
                            <img className="w-full h-32 object-cover rounded-lg mb-3" src={fabric.image_link} alt={fabric.name} />
                            <div className="text-lg font-semibold text-gray-800 mb-1">{fabric.name}</div>
                            <div className="text-base text-blue-600 font-medium mb-2">
                              ${fabric.dummy_price_per_yard.toFixed(2)} per yard
                            </div>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {fabric.tags.map((tag, i) => (
                                <span key={i} className="bg-gray-200 text-gray-600 text-xs font-medium px-1.5 py-0.5 rounded-md">{tag}</span>
                              ))}
                            </div>
                            <div className="text-sm text-gray-600 leading-snug">{fabric.description}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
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
                {!customUploads.inspiration || customUploads.inspiration.length === 0 ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-600">
                      Upload images that capture the overall aesthetic or mood you're aiming for
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                      You can upload up to 10 images at once
                    </p>
                    <button 
                      onClick={triggerInspirationUpload}
                      className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Upload Inspiration Images
                    </button>
                    <input
                      ref={inspirationFileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileUpload('inspiration', e)}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="border border-gray-300 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-700">Inspiration Images</h4>
                        <p className="text-xs text-gray-500">
                          {customUploads.inspiration.length} of 10 images uploaded
                        </p>
                      </div>
                      <button
                        onClick={() => setCustomUploads(prev => ({ ...prev, inspiration: [] }))}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remove All
                      </button>
                    </div>
                    
                    {/* Image Gallery Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                      {customUploads.inspiration.map((image, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={URL.createObjectURL(image)}
                            alt={`Inspiration ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            onClick={() => removeInspirationImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ×
                          </button>
                          <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 py-0.5 rounded">
                            {index + 1}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* File Names */}
                    <div className="mb-3 max-h-20 overflow-y-auto">
                      <div className="text-xs text-gray-600 space-y-1">
                        {customUploads.inspiration.map((image, index) => (
                          <div key={index} className="truncate">
                            {index + 1}. {image.name}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Add More Button */}
                    {customUploads.inspiration.length < 10 && (
                      <button 
                        onClick={triggerInspirationUpload}
                        className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors mb-2"
                      >
                        Add More Images ({10 - customUploads.inspiration.length} remaining)
                      </button>
                    )}
                    
                    <input
                      ref={inspirationFileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => handleFileUpload('inspiration', e)}
                      className="hidden"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCustomization;
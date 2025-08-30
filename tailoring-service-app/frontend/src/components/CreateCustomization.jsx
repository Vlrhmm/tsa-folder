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
  const [showCustomFabricForm, setShowCustomFabricForm] = useState(false);
  const [customFabricData, setCustomFabricData] = useState({
    name: '',
    description: '',
    image: null,
    imagePreview: null
  });
  
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const inspirationFileInputRef = useRef(null);
  const customFabricFileInputRef = useRef(null);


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

  const validateForm = () => {
    const errors = {};

    // Validate design name
    if (!formData.name || formData.name.trim().length === 0) {
      errors.name = 'Design name is required';
    } else if (formData.name.trim().length < 3) {
      errors.name = 'Design name must be at least 3 characters long';
    } else if (formData.name.trim().length > 50) {
      errors.name = 'Design name must not exceed 50 characters';
    }

    // Validate measurements - ensure required measurements are filled
    const currentConfig = OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType];
    const requiredMeasurements = currentConfig.measurements.filter(m => m.required);
    
    requiredMeasurements.forEach(measurement => {
      const value = formData.measurements[measurement.key];
      if (!value || value.trim().length === 0) {
        if (!errors.measurements) errors.measurements = {};
        errors.measurements[measurement.key] = `${measurement.label} is required`;
      } else if (isNaN(value) || parseFloat(value) <= 0) {
        if (!errors.measurements) errors.measurements = {};
        errors.measurements[measurement.key] = `${measurement.label} must be a positive number`;
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (isSubmitting) return;

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const customizationData = {
        id: existingCustomization?.id || Date.now(),
        name: formData.name.trim(),
        outfitType: formData.outfitType,
        status: existingCustomization?.status || 'draft',
        createdDate: existingCustomization?.createdDate || new Date().toISOString().split('T')[0],
        lastModified: new Date().toISOString().split('T')[0],
        sleeves: formData.sleeves,
        neckline: formData.neckline,
        corset: formData.corset,
        color: formData.color,
        measurements: formData.measurements,
        fabricType: formData.fabricType,
        notes: formData.notes,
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

      await onSave?.(customizationData);
    } catch (error) {
      console.error('Error saving customization:', error);
      setValidationErrors({ general: 'Failed to save customization. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentConfig = OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType];

  const outfitTypes = [
    { id: 'dress', label: 'Dress', image: 'https://placehold.co/64x64/e0e7ff/6366f1?text=Dress&font=roboto' },
    { id: 'blouse', label: 'Blouse', image: 'https://placehold.co/64x64/ecfdf5/22c55e?text=Blouse&font=roboto' },
    { id: 'skirt', label: 'Skirt', image: 'https://placehold.co/64x64/fef3c7/f59e0b?text=Skirt&font=roboto' },
    { id: 'trousers', label: 'Trousers', image: 'https://placehold.co/64x64/f3e8ff/a855f7?text=Pants&font=roboto' }
  ];

  const sleeveOptions = [
    { id: 'cap', label: 'Cap Sleeve', image: 'https://placehold.co/64x64/ddd6fe/8b5cf6?text=Cap&font=roboto' },
    { id: 'long', label: 'Long Sleeve', image: 'https://placehold.co/64x64/dcfce7/16a34a?text=Long&font=roboto' },
    { id: 'short', label: 'Short Sleeve', image: 'https://placehold.co/64x64/fed7d7/f56565?text=Short&font=roboto' },
    { id: 'bell', label: 'Bell Sleeve', image: 'https://placehold.co/64x64/fdf2f8/ec4899?text=Bell&font=roboto' }
  ];

  const necklineOptions = [
    { id: 'v-neck', label: 'V-Neck', image: 'https://placehold.co/64x64/fee2e2/dc2626?text=V-Neck&font=roboto' },
    { id: 'round', label: 'Round Neck', image: 'https://placehold.co/64x64/eff6ff/2563eb?text=Round&font=roboto' },
    { id: 'sweetheart', label: 'Sweetheart', image: 'https://placehold.co/64x64/fef7cd/ca8a04?text=Heart&font=roboto' },
    { id: 'boat', label: 'Boat Neck', image: 'https://placehold.co/64x64/f0fdf4/15803d?text=Boat&font=roboto' }
  ];

  const corsetOptions = [
    { id: 'boned', label: 'Boned', image: 'https://placehold.co/64x64/f3e8ff/a855f7?text=Boned&font=roboto' },
    { id: 'overbust', label: 'Overbust', image: 'https://placehold.co/64x64/fdf2f8/ec4899?text=Over&font=roboto' },
    { id: 'underbust', label: 'Underbust', image: 'https://placehold.co/64x64/e0e7ff/6366f1?text=Under&font=roboto' }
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

  const handleCustomFabricImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCustomFabricData(prev => ({
          ...prev,
          image: file,
          imagePreview: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerCustomFabricUpload = () => {
    customFabricFileInputRef.current?.click();
  };

  const handleCustomFabricSave = () => {
    if (customFabricData.name && customFabricData.image) {
      const customFabric = {
        name: customFabricData.name,
        description: customFabricData.description || `Custom fabric: ${customFabricData.name}`,
        tags: ['Custom', 'User Upload'],
        image_link: customFabricData.imagePreview,
        isCustom: true
      };
      
      setCurrentFabric(customFabric);
      setShowCustomFabricForm(false);
      setCustomFabricData({
        name: '',
        description: '',
        image: null,
        imagePreview: null
      });
      closeModal();
    }
  };

  const cancelCustomFabric = () => {
    setShowCustomFabricForm(false);
    setCustomFabricData({
      name: '',
      description: '',
      image: null,
      imagePreview: null
    });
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
              {validationErrors.general && (
                <div className="flex-1 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                  <p className="text-red-600 text-sm">{validationErrors.general}</p>
                </div>
              )}
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className={`border px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  isSubmitting 
                    ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed' 
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Save className="h-4 w-4" />
                {isSubmitting ? 'Saving...' : 'Save Design'}
              </button>
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className={`px-6 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  isSubmitting 
                    ? 'bg-gray-400 text-white cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                {isSubmitting ? 'Processing...' : 'Proceed to Order'}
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
                onChange={(e) => {
                  handleInputChange('name', e.target.value);
                  // Clear validation error when user starts typing
                  if (validationErrors.name) {
                    setValidationErrors(prev => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Enter a name for your design..."
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  validationErrors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
              />
              {validationErrors.name && (
                <p className="text-red-600 text-sm mt-2">{validationErrors.name}</p>
              )}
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
                    <img src={type.image} alt={type.label} className="w-12 h-12 mx-auto mb-2 rounded" />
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
                      <img src={sleeve.image} alt={sleeve.label} className="w-12 h-12 mx-auto mb-2 rounded" />
                      <div className="font-medium text-sm">{sleeve.label}</div>
                    </button>
                  ))}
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
                      <img src={neckline.image} alt={neckline.label} className="w-12 h-12 mx-auto mb-2 rounded" />
                      <div className="font-medium text-sm">{neckline.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Corset Style - Conditionally rendered */}
            {currentConfig.sections.includes('corset') && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Corset Style</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {corsetOptions.map((corset) => (
                    <button
                      key={corset.id}
                      onClick={() => handleInputChange('corset', corset.id)}
                      className={`p-4 border-2 rounded-lg text-center transition-all duration-200 ${
                        formData.corset === corset.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <img src={corset.image} alt={corset.label} className="w-12 h-12 mx-auto mb-2 rounded" />
                      <div className="font-medium text-sm">{corset.label}</div>
                    </button>
                  ))}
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
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Selected Fabric</h3>
                  <button
                    className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors"
                    onClick={openModal}
                  >
                    Change Fabric
                  </button>
                </div>
        
                <div className="flex gap-4 mb-4">
                  <img
                    className="w-20 h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                    src={currentFabric.image_link}
                    alt={currentFabric.name}
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 mb-1">{currentFabric.name}</div>
                    <div className="flex flex-wrap gap-1">
                      {currentFabric.tags.map((tag, index) => (
                        <span key={index} className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
        
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Description</div>
                  <div className="text-sm text-gray-700">
                    {currentFabric.description}
                  </div>
                </div>
        
                {isModalOpen && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                      <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900">Select Fabric</h2>
                        <button 
                          className="text-gray-400 hover:text-gray-600 text-2xl font-light"
                          onClick={closeModal}
                        >
                          ×
                        </button>
                      </div>
                      <div className="p-6 overflow-y-auto flex-1">
                        {!showCustomFabricForm ? (
                          <>
                            <div className="flex justify-between items-center mb-6">
                              <h3 className="text-lg font-medium text-gray-900">Choose from our collection</h3>
                              <button
                                onClick={() => setShowCustomFabricForm(true)}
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
                                    currentFabric.name === fabric.name 
                                      ? 'border-blue-500 bg-blue-50' 
                                      : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                  onClick={() => handleFabricSelection(fabric)}
                                >
                                  <img className="w-full h-32 object-cover rounded-lg mb-3" src={fabric.image_link} alt={fabric.name} />
                                  <div className="font-semibold text-gray-900 mb-1">{fabric.name}</div>
                                  <div className="flex flex-wrap gap-1 mb-2">
                                    {fabric.tags.map((tag, i) => (
                                      <span key={i} className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded">{tag}</span>
                                    ))}
                                  </div>
                                  <div className="text-sm text-gray-600">{fabric.description}</div>
                                </button>
                              ))}
                            </div>
                          </>
                        ) : (
                          <div className="max-w-2xl mx-auto">
                            <div className="flex items-center justify-between mb-6">
                              <h3 className="text-lg font-medium text-gray-900">Upload Custom Fabric</h3>
                              <button
                                onClick={cancelCustomFabric}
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
                                <div 
                                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-gray-400 transition-colors"
                                  onClick={triggerCustomFabricUpload}
                                >
                                  {customFabricData.imagePreview ? (
                                    <div className="text-center">
                                      <img 
                                        src={customFabricData.imagePreview} 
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
                                </div>
                                <input
                                  ref={customFabricFileInputRef}
                                  type="file"
                                  accept="image/*"
                                  onChange={handleCustomFabricImageUpload}
                                  className="hidden"
                                />
                              </div>

                              {/* Fabric Name */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Fabric Name *
                                </label>
                                <input
                                  type="text"
                                  value={customFabricData.name}
                                  onChange={(e) => setCustomFabricData(prev => ({...prev, name: e.target.value}))}
                                  placeholder="e.g., Vintage Lace, Custom Silk..."
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                              </div>

                              {/* Fabric Description */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Description (Optional)
                                </label>
                                <textarea
                                  value={customFabricData.description}
                                  onChange={(e) => setCustomFabricData(prev => ({...prev, description: e.target.value}))}
                                  placeholder="Describe the fabric texture, color, or any special properties..."
                                  rows={3}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                />
                              </div>

                              {/* Action Buttons */}
                              <div className="flex gap-3 pt-4">
                                <button
                                  onClick={handleCustomFabricSave}
                                  disabled={!customFabricData.name || !customFabricData.image}
                                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                                >
                                  Use This Fabric
                                </button>
                                <button
                                  onClick={cancelCustomFabric}
                                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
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
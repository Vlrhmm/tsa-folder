import React, { useEffect } from 'react';
import { ArrowLeft, Save, ShoppingBag } from 'lucide-react';
import { OUTFIT_CUSTOMIZATION_CONFIG } from '../data/sampleData';
import useCustomizationForm from '../hooks/useCustomizationForm';
import useFileUpload from '../hooks/useFileUpload';
import useFabricSelection from '../hooks/useFabricSelection';
import DesignNameSection from '../partials/forms/DesignNameSection';
import OutfitTypeSection from '../partials/forms/OutfitTypeSection';
import StyleOptionsSection from '../partials/forms/StyleOptionsSection';
import MeasurementsSection from '../partials/forms/MeasurementsSection';
import FabricSelectionSection from '../partials/forms/FabricSelectionSection';
import InspirationSection from '../partials/forms/InspirationSection';
import FabricModal from '../partials/modals/FabricModal';

const CreateCustomization = ({ onBack, onSave, existingCustomization = null }) => {
  
  const {
    formData,
    validationErrors,
    isSubmitting,
    setIsSubmitting,
    updateFormData,
    updateMeasurement,
    clearValidationError,
    clearMeasurementValidationError,
    validateForm,
    setValidationErrors
  } = useCustomizationForm(existingCustomization);

  const {
    customUploads,
    handleInspirationUpload,
    removeInspirationImage,
    removeAllInspirationImages,
    getNewFilesForUpload,
    getRemovedImageIds,
    clearRemovedImageIds
  } = useFileUpload(existingCustomization?.images);

  // Extract fabric from existing customization for initialization
  const initialFabricName = existingCustomization?.configuration?.fabricType;
  
  const {
    currentFabric,
    isModalOpen,
    openModal,
    closeModal,
    handleFabricSelection: originalHandleFabricSelection
  } = useFabricSelection(initialFabricName);

  // Enhanced fabric selection handler that also updates form data
  const handleFabricSelection = (fabric) => {
    originalHandleFabricSelection(fabric);
    updateFormData('fabricType', fabric.name.toLowerCase());
  };

  // Sync fabric selection with form data on mount if there's existing data
  useEffect(() => {
    if (existingCustomization && currentFabric) {
      const expectedFabricType = currentFabric.name.toLowerCase();
      if (formData.fabricType !== expectedFabricType) {
        updateFormData('fabricType', expectedFabricType);
      }
    }
  }, [currentFabric, formData.fabricType, existingCustomization, updateFormData]);





  const handleSave = async () => {
    if (isSubmitting) return;

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Get current state data with debugging
      const newFilesForUpload = getNewFilesForUpload();
      const removedImageIds = getRemovedImageIds();

      console.log('💾 [SAVE CUSTOMIZATION] Preparing data for save:', {
        hasExistingCustomization: !!existingCustomization,
        customizationId: existingCustomization?.id,
        newFilesCount: newFilesForUpload.length,
        removedImageIds: removedImageIds,
        hasRemovals: removedImageIds.length > 0,
        currentImages: customUploads.inspiration?.length || 0
      });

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
        // Add only new files for API upload (existing images are already on server)
        images: newFilesForUpload,
        // Add removed image IDs for server-side cleanup
        removedImageIds: removedImageIds,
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
                id: image.id,
                name: image.name,
                size: image.size,
                type: image.type,
                isExisting: image.isExisting,
                lastModified: image.lastModified || null
              }))
            : []
        },
        customUploads: customUploads
      };

      console.log('📤 [SAVE CUSTOMIZATION] Final data being sent to API:', {
        removedImageIds: customizationData.removedImageIds,
        imagesForUpload: customizationData.images.length,
        dataSize: JSON.stringify(customizationData).length
      });

      await onSave?.(customizationData);

      console.log('✅ [SAVE CUSTOMIZATION] Save successful, clearing removed image IDs');
      // Clear removed image IDs after successful save
      clearRemovedImageIds();
    } catch (error) {
      console.error('Error saving customization:', error);
      setValidationErrors({ general: 'Failed to save customization. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentConfig = OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType];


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
            <DesignNameSection 
              value={formData.name}
              onChange={(value) => updateFormData('name', value)}
              error={validationErrors.name}
              onErrorClear={() => clearValidationError('name')}
            />

            <OutfitTypeSection 
              selectedType={formData.outfitType}
              onTypeChange={(type) => updateFormData('outfitType', type)}
            />

            <StyleOptionsSection 
              currentConfig={currentConfig}
              formData={formData}
              onStyleChange={updateFormData}
            />

            <MeasurementsSection 
              currentConfig={currentConfig}
              measurements={formData.measurements}
              onMeasurementChange={updateMeasurement}
              validationErrors={validationErrors}
              onMeasurementErrorClear={clearMeasurementValidationError}
            />

            <FabricSelectionSection 
              currentConfig={currentConfig}
              currentFabric={currentFabric}
              onOpenModal={openModal}
            />

            <InspirationSection 
              currentConfig={currentConfig}
              notes={formData.notes}
              onNotesChange={(value) => updateFormData('notes', value)}
              inspirationImages={customUploads.inspiration}
              onAddImages={handleInspirationUpload}
              onRemoveImage={removeInspirationImage}
              onRemoveAllImages={removeAllInspirationImages}
            />
          </div>
        </div>
      </div>
      
      <FabricModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        currentFabric={currentFabric}
        onFabricSelect={handleFabricSelection}
      />
    </div>
  );
};

export default CreateCustomization;
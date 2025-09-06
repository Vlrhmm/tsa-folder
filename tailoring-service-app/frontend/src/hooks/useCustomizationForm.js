import { useState, useEffect, useRef } from 'react';
import { OUTFIT_CUSTOMIZATION_CONFIG } from '../data/sampleData';

const useCustomizationForm = (existingCustomization = null) => {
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

  

  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Track if we've initialized from existing customization
  const hasInitializedFromExisting = useRef(false);

  // Load existing customization data
  useEffect(() => {
    if (existingCustomization && !hasInitializedFromExisting.current) {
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
      hasInitializedFromExisting.current = true;
    }
  }, [existingCustomization]);

  // Update measurements when outfit type changes (but preserve existing values)
  useEffect(() => {
    // If we have existing customization and we've initialized from it,
    // don't override the measurements that were just loaded
    if (existingCustomization && hasInitializedFromExisting.current) {
      return;
    }
    
    const config = OUTFIT_CUSTOMIZATION_CONFIG[formData.outfitType];
    const currentMeasurements = formData.measurements;
    const hasExistingMeasurements = Object.values(currentMeasurements).some(value => value && value !== '');
    
    // If we have measurements with values, preserve them
    if (hasExistingMeasurements) {
      return;
    }
    
    const currentMeasurementKeys = Object.keys(currentMeasurements);
    const requiredMeasurementKeys = config.measurements.map(m => m.key);
    
    // Only update if the required measurements structure has changed
    const measurementsChanged = !requiredMeasurementKeys.every(key => 
      currentMeasurementKeys.includes(key)
    ) || !currentMeasurementKeys.every(key => 
      requiredMeasurementKeys.includes(key)
    );

    if (measurementsChanged) {
      const newMeasurements = {};
      config.measurements.forEach(measurement => {
        newMeasurements[measurement.key] = currentMeasurements[measurement.key] || '';
      });
      setFormData(prev => ({ ...prev, measurements: newMeasurements }));
    }
  }, [formData.outfitType, existingCustomization]);

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateMeasurement = (key, value) => {
    setFormData(prev => ({
      ...prev,
      measurements: { ...prev.measurements, [key]: value }
    }));
  };

  const clearValidationError = (field) => {
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const clearMeasurementValidationError = (measurementKey) => {
    if (validationErrors.measurements?.[measurementKey]) {
      setValidationErrors(prev => ({
        ...prev,
        measurements: {
          ...prev.measurements,
          [measurementKey]: undefined
        }
      }));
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

  
  
  return {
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
  };
};

export default useCustomizationForm;
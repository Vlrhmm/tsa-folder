import FormField from '../ui/FormField';

const MeasurementsSection = ({ 
  currentConfig, 
  measurements, 
  onMeasurementChange, 
  validationErrors,
  onMeasurementErrorClear
}) => {
  if (!currentConfig.sections.includes('measurements')) {
    return null;
  }
  
  const handleMeasurementChange = (key, value) => {
    onMeasurementChange(key, value);
    // Clear validation error when user starts typing
    if (validationErrors?.measurements?.[key] && onMeasurementErrorClear) {
      onMeasurementErrorClear(key);
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Measurements</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentConfig.measurements.map((measurement) => (
          <FormField
            key={measurement.key}
            label={measurement.label}
            value={measurements[measurement.key] || ''}
            onChange={(value) => handleMeasurementChange(measurement.key, value)}
            placeholder={measurement.placeholder}
            error={validationErrors?.measurements?.[measurement.key]}
            required={measurement.required}
          />
        ))}
      </div>
    </div>
  );
};

export default MeasurementsSection;
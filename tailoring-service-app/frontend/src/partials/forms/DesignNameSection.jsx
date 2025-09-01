import FormField from '../ui/FormField';

const DesignNameSection = ({ value, onChange, error, onErrorClear }) => {
  const handleChange = (newValue) => {
    onChange(newValue);
    // Clear validation error when user starts typing
    if (error && onErrorClear) {
      onErrorClear();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Design Name</h3>
      <FormField
        value={value}
        onChange={handleChange}
        placeholder="Enter a name for your design..."
        error={error}
        required
      />
    </div>
  );
};

export default DesignNameSection;
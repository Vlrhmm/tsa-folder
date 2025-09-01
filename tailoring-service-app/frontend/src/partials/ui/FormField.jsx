import ValidationMessage from './ValidationMessage';

const FormField = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  required = false,
  className = '',
  inputClassName = '',
  rows,
  ...props
}) => {
  const baseInputClasses = `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
    error ? 'border-red-300 bg-red-50' : 'border-gray-300'
  }`;

  const InputComponent = type === 'textarea' ? 'textarea' : 'input';

  const handleChange = (e) => {
    onChange?.(e.target.value);
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <InputComponent
        type={type === 'textarea' ? undefined : type}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={`${baseInputClasses} ${inputClassName}`}
        rows={type === 'textarea' ? rows : undefined}
        {...props}
      />
      <ValidationMessage error={error} />
    </div>
  );
};

export default FormField;
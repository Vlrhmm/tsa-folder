const OptionSelector = ({ 
  options, 
  selectedValue, 
  onSelect, 
  title, 
  columns = 4,
  showImages = true 
}) => {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3', 
    4: 'grid-cols-2 md:grid-cols-4'
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className={`grid ${gridCols[columns]} gap-4`}>
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelect(option.id)}
            className={`p-4 border-2 rounded-lg text-center transition-all duration-200 ${
              selectedValue === option.id
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {showImages && option.image && (
              <img 
                src={option.image} 
                alt={option.label} 
                className="w-12 h-12 mx-auto mb-2 rounded" 
              />
            )}
            <div className="font-medium text-sm">{option.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default OptionSelector;
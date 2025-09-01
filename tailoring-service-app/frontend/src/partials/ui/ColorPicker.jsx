const ColorPicker = ({ 
  colors, 
  selectedColor, 
  onColorSelect, 
  title = "Color", 
  className = '' 
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      <h4 className="text-sm font-medium text-gray-700">{title}</h4>
      <div className="flex flex-wrap gap-3">
        {colors.map((color) => (
          <button
            key={color}
            onClick={() => onColorSelect(color)}
            className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
              selectedColor === color
                ? 'border-gray-400 scale-110 shadow-md'
                : 'border-gray-200 hover:scale-105'
            }`}
            style={{ backgroundColor: color }}
            title={color}
            aria-label={`Select color ${color}`}
          />
        ))}
      </div>
    </div>
  );
};

export default ColorPicker;
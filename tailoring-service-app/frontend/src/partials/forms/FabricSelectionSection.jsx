const FabricSelectionSection = ({ 
  currentConfig, 
  currentFabric, 
  onOpenModal 
}) => {
  if (!currentConfig.sections.includes('fabric')) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Selected Fabric</h3>
        <button
          className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors"
          onClick={onOpenModal}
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
              <span 
                key={index} 
                className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-3">
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
          Description
        </div>
        <div className="text-sm text-gray-700">
          {currentFabric.description}
        </div>
      </div>
    </div>
  );
};

export default FabricSelectionSection;
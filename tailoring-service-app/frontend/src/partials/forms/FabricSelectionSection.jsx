const FabricSelectionSection = ({ 
  currentConfig, 
  currentFabric, 
  onOpenModal 
}) => {
  if (!currentConfig.sections.includes('fabric')) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900">Selected Fabric</h3>
        <button
          className="min-h-[44px] px-4 py-2.5 text-blue-600 text-sm font-medium hover:text-blue-700 hover:bg-blue-50 active:bg-blue-100 rounded-lg transition-colors touch-manipulation border border-blue-200"
          onClick={onOpenModal}
        >
          Change Fabric
        </button>
      </div>

      <div className="flex gap-3 sm:gap-4 mb-4">
        <img
          className="w-24 h-20 sm:w-20 sm:h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
          src={currentFabric.image_link}
          alt={currentFabric.name}
        />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 mb-1.5 text-base">{currentFabric.name}</div>
          <div className="flex flex-wrap gap-1.5">
            {currentFabric.tags.map((tag, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-600 text-xs font-medium px-2.5 py-1.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
          Description
        </div>
        <div className="text-sm text-gray-700 leading-relaxed">
          {currentFabric.description}
        </div>
      </div>
    </div>
  );
};

export default FabricSelectionSection;
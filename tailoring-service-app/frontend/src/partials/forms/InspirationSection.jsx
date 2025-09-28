import { Upload } from 'lucide-react';
import FormField from '../ui/FormField';
import FileUploadZone from '../ui/FileUploadZone';

const InspirationSection = ({
  currentConfig,
  notes,
  onNotesChange,
  inspirationImages,
  onAddImages,
  onRemoveImage,
  onRemoveAllImages
}) => {
  if (!currentConfig.sections.includes('notes')) {
    return null;
  }

  const hasImages = inspirationImages && inspirationImages.length > 0;
  const remainingSlots = 10 - (inspirationImages?.length || 0);

  // Helper function to get image source URL
  const getImageSrc = (image) => {
    console.log('image: ', image);
    
    // For unified image format: check if it has a file (new upload) or url (existing)
    if (image.file instanceof File) {
      return image.url; // blob URL created by useFileUpload
    }
    if (image.url) {
      return image.url; // API URL for existing images
    }
    // Fallback for old format (direct File objects)
    if (image instanceof File) {
      return URL.createObjectURL(image);
    }
    // Fallback - should not happen
    return '';
  };

  // Helper function to get image name
  const getImageName = (image) => {
    return image.name || image.original_name || `Image ${Date.now()}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Notes & Inspiration</h3>
      
      <FormField
        type="textarea"
        value={notes}
        onChange={onNotesChange}
        placeholder="Add specific details or special requests for your design..."
        rows={4}
        className="mb-4"
      />

      {!hasImages ? (
        <FileUploadZone
          onFileSelect={onAddImages}
          multiple
          className="text-center"
        >
          <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-600">
            Upload images that capture the overall aesthetic or mood you're aiming for
          </p>
          <p className="text-xs text-gray-500 mb-3">
            You can upload up to 10 images at once
          </p>
          <button className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Upload Inspiration Images
          </button>
        </FileUploadZone>
      ) : (
        <div className="border border-gray-300 rounded-lg p-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700">Inspiration Images</h4>
              <p className="text-xs text-gray-500">
                {inspirationImages.length} of 10 images uploaded
              </p>
            </div>
            <button
              onClick={onRemoveAllImages}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              Remove All
            </button>
          </div>
          
          {/* Image Gallery Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            {inspirationImages.map((image, index) => (
              <div key={image.id || index} className="relative group">
                <img
                  src={getImageSrc(image)}
                  alt={`Inspiration ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg border border-gray-200"
                  onError={(e) => {
                    console.warn('Failed to load image:', image);
                    e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTMgM1YyMUgyMVYzSDNaTTUgNUgxOVYxOUg1VjVaTTcgN1YxN0gxN1Y3SDdaTTkgOVYxNUgxNVY5SDlaIiBmaWxsPSIjQ0NDIi8+Cjwvc3ZnPgo=';
                  }}
                />
                <button
                  onClick={() => onRemoveImage(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
                <div className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 py-0.5 rounded">
                  {index + 1}
                </div>
                {/* Visual indicator for new vs existing images */}
                {image.isExisting === false && (
                  <div className="absolute top-1 left-1 bg-green-500 text-white text-xs px-1 py-0.5 rounded">
                    New
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* File Names */}
          <div className="mb-3 max-h-20 overflow-y-auto">
            <div className="text-xs text-gray-600 space-y-1">
              {inspirationImages.map((image, index) => (
                <div key={image.id || index} className="truncate flex items-center gap-2">
                  <span>{index + 1}. {getImageName(image)}</span>
                  {image.isExisting === false && (
                    <span className="bg-green-100 text-green-700 px-1 rounded text-xs">New</span>
                  )}
                  {image.size && (
                    <span className="text-gray-500">({(image.size / 1024).toFixed(1)}KB)</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Add More Button */}
          {remainingSlots > 0 && (
            <FileUploadZone
              onFileSelect={onAddImages}
              multiple
              className="w-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors mb-2 p-4"
            >
              <div className="text-center">
                Add More Images ({remainingSlots} remaining)
              </div>
            </FileUploadZone>
          )}
        </div>
      )}
    </div>
  );
};

export default InspirationSection;
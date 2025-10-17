import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

const ImageUpload = ({
  onUpload,
  onRemove,
  currentImage = null,
  maxSize = 2048, // KB
  acceptedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'],
  label = "Upload Image",
  helpText = "Click to upload or drag and drop",
  showPreview = true
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    // Check file type
    if (!acceptedTypes.includes(file.type)) {
      setError(`Invalid file type. Accepted: ${acceptedTypes.join(', ')}`);
      return false;
    }

    // Check file size (convert maxSize from KB to bytes)
    if (file.size > maxSize * 1024) {
      setError(`File too large. Maximum size: ${maxSize / 1024}MB`);
      return false;
    }

    setError(null);
    return true;
  };

  const handleFile = async (file) => {
    if (!validateFile(file)) return;

    setUploading(true);
    try {
      await onUpload(file);
      setError(null);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    if (onRemove) {
      onRemove();
    }
    setError(null);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">{label}</label>

      {/* Preview */}
      {showPreview && currentImage && (
        <div className="relative inline-block">
          <img
            src={currentImage}
            alt="Preview"
            className="w-40 h-40 sm:w-32 sm:h-32 object-cover rounded-lg border-2 border-gray-300"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-red-600 active:bg-red-700 transition-colors shadow-lg touch-manipulation"
            aria-label="Remove image"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Upload Area */}
      {!currentImage && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleButtonClick}
          className={`
            relative border-2 border-dashed rounded-lg p-6 sm:p-8 text-center cursor-pointer transition-all min-h-[160px] flex items-center justify-center touch-manipulation
            ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400 active:border-blue-400'}
            ${uploading ? 'opacity-50 pointer-events-none' : ''}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedTypes.join(',')}
            onChange={handleChange}
            className="hidden"
          />

          <div className="flex flex-col items-center gap-3">
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-14 w-14 border-b-2 border-blue-600"></div>
                <p className="text-sm text-gray-600 font-medium">Uploading...</p>
              </>
            ) : (
              <>
                <div className="w-14 h-14 sm:w-12 sm:h-12 bg-gray-100 rounded-full flex items-center justify-center">
                  {dragActive ? (
                    <ImageIcon className="h-7 w-7 sm:h-6 sm:w-6 text-blue-600" />
                  ) : (
                    <Upload className="h-7 w-7 sm:h-6 sm:w-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <p className="text-sm sm:text-base font-medium text-gray-700">{helpText}</p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Max size: {maxSize / 1024}MB
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;

import { useRef } from 'react';
import { Upload } from 'lucide-react';

const FileUploadZone = ({
  onFileSelect,
  accept = 'image/*',
  multiple = false,
  maxSize = 5 * 1024 * 1024, // 5MB default
  className = '',
  children,
  disabled = false
}) => {
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    
    if (files.length === 0) return;

    // Validate files
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        alert(`File ${file.name} is too large. Maximum size is ${Math.round(maxSize / (1024 * 1024))}MB.`);
        return false;
      }
      
      if (accept === 'image/*' && !file.type.startsWith('image/')) {
        alert(`File ${file.name} is not a valid image.`);
        return false;
      }
      
      return true;
    });

    if (validFiles.length > 0) {
      onFileSelect(multiple ? validFiles : validFiles[0]);
    }

    // Reset input value to allow re-selecting the same file
    event.target.value = '';
  };

  const triggerFileSelect = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      className={`border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-gray-400 transition-colors ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
      onClick={triggerFileSelect}
    >
      {children || (
        <div className="text-center">
          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            Click to upload {multiple ? 'files' : 'a file'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {accept === 'image/*' ? 'PNG, JPG' : accept} up to {Math.round(maxSize / (1024 * 1024))}MB
          </p>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />
    </div>
  );
};

export default FileUploadZone;
import { useState } from 'react';

const useFileUpload = () => {
  const [customUploads, setCustomUploads] = useState({
    sleeves: null,
    neckline: null,
    inspiration: []
  });

  const handleInspirationUpload = (newFiles) => {
    const files = Array.isArray(newFiles) ? newFiles : [newFiles];
    
    if (files.length > 0) {
      setCustomUploads(prev => {
        const currentImages = prev.inspiration || [];
        const availableSlots = 10 - currentImages.length;
        const filesToAdd = files.slice(0, availableSlots);
        
        if (files.length > availableSlots && availableSlots > 0) {
          alert(`Only ${availableSlots} more images can be added. Total limit is 10 images.`);
        } else if (availableSlots === 0) {
          alert('Maximum of 10 images allowed. Please remove some images first.');
          return prev;
        }

        return {
          ...prev,
          inspiration: [...currentImages, ...filesToAdd]
        };
      });
    }
  };

  const removeInspirationImage = (indexToRemove) => {
    setCustomUploads(prev => ({
      ...prev,
      inspiration: prev.inspiration.filter((_, index) => index !== indexToRemove)
    }));
  };

  const removeAllInspirationImages = () => {
    setCustomUploads(prev => ({ ...prev, inspiration: [] }));
  };

  const handleCustomUpload = (type, file) => {
    if (file) {
      setCustomUploads(prev => ({ ...prev, [type]: file }));
    }
  };

  return {
    customUploads,
    handleInspirationUpload,
    removeInspirationImage,
    removeAllInspirationImages,
    handleCustomUpload,
    setCustomUploads
  };
};

export default useFileUpload;
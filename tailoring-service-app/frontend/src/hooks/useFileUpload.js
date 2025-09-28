import { useState, useEffect } from 'react';

const useFileUpload = (initialImages = []) => {
  const [customUploads, setCustomUploads] = useState({
    sleeves: null,
    neckline: null,
    inspiration: []
  });

  // Track removed existing images for server-side cleanup
  const [removedImageIds, setRemovedImageIds] = useState([]);

  // Transform API image objects to unified format
  const transformApiImage = (apiImage, index) => ({
    id: apiImage.id,
    file: null,
    url: apiImage.url,
    name: apiImage.original_name || apiImage.name || `image-${index + 1}`,
    size: apiImage.file_size || 0,
    type: apiImage.mime_type || 'image/jpeg',
    isExisting: true,
    uploadOrder: apiImage.upload_order || index + 1
  });

  // Transform new File objects to unified format
  const transformNewFile = (file, index, currentLength) => ({
    id: `upload_${Date.now()}_${Math.random()}`,
    file: file,
    url: URL.createObjectURL(file),
    name: file.name,
    size: file.size,
    type: file.type,
    isExisting: false,
    uploadOrder: currentLength + index + 1
  });

  // Initialize with existing images on mount
  useEffect(() => {
    if (initialImages && initialImages.length > 0) {
      const transformedImages = initialImages.map(transformApiImage);

      setCustomUploads(prev => ({
        ...prev,
        inspiration: transformedImages
      }));

      // Reset removed image IDs when initializing with new data
      if (removedImageIds.length > 0) {
        setRemovedImageIds([]);
      }
    }
  }, [initialImages]);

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

        // Transform new files to unified format
        const transformedFiles = filesToAdd.map((file, index) =>
          transformNewFile(file, index, currentImages.length)
        );

        return {
          ...prev,
          inspiration: [...currentImages, ...transformedFiles]
        };
      });
    }
  };

  const removeInspirationImage = (indexToRemove) => {
    setCustomUploads(prev => {
      const imageToRemove = prev.inspiration[indexToRemove];

      // Track existing images for server-side deletion
      if (imageToRemove?.isExisting && imageToRemove.id) {
        setRemovedImageIds(prevRemoved => {
          // Validate we're not adding duplicates
          if (prevRemoved.includes(imageToRemove.id)) {
            return prevRemoved;
          }

          const newRemovedIds = [...prevRemoved, imageToRemove.id];
          return newRemovedIds;
        });
      }
      

      // Revoke blob URL for new uploads to prevent memory leaks
      if (imageToRemove && !imageToRemove.isExisting && imageToRemove.url?.startsWith('blob:')) {
        URL.revokeObjectURL(imageToRemove.url);
      }

      return {
        ...prev,
        inspiration: prev.inspiration.filter((_, index) => index !== indexToRemove)
      };
    });
  };

  const removeAllInspirationImages = () => {
    setCustomUploads(prev => {
      // Track all existing images for server-side deletion
      const existingImageIds = prev.inspiration
        .filter(image => image.isExisting && image.id)
        .map(image => image.id);

      if (existingImageIds.length > 0) {
        setRemovedImageIds(prevRemoved => {
          const newRemovedIds = [...prevRemoved, ...existingImageIds];
          return newRemovedIds;
        });
      }

      // Revoke blob URLs for new uploads
      prev.inspiration.forEach(image => {
        if (!image.isExisting && image.url?.startsWith('blob:')) {
          URL.revokeObjectURL(image.url);
        }
      });

      return { ...prev, inspiration: [] };
    });
  };

  const handleCustomUpload = (type, file) => {
    if (file) {
      setCustomUploads(prev => ({ ...prev, [type]: file }));
    }
  };

  // Helper function to get only new files for upload
  const getNewFilesForUpload = () => {
    return customUploads.inspiration
      .filter(image => !image.isExisting && image.file instanceof File)
      .map(image => image.file);
  };

  // Helper function to get image IDs marked for removal
  const getRemovedImageIds = () => {
    return removedImageIds;
  };

  // Helper function to clear removed image IDs (after successful update)
  const clearRemovedImageIds = () => {
    setRemovedImageIds([]);
  };

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      customUploads.inspiration.forEach(image => {
        if (!image.isExisting && image.url?.startsWith('blob:')) {
          URL.revokeObjectURL(image.url);
        }
      });
    };
  }, []);

  return {
    customUploads,
    handleInspirationUpload,
    removeInspirationImage,
    removeAllInspirationImages,
    handleCustomUpload,
    setCustomUploads,
    getNewFilesForUpload,
    getRemovedImageIds,
    clearRemovedImageIds
  };
};

export default useFileUpload;
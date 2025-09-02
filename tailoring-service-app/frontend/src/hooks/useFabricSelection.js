import { useState } from 'react';
import { fabricData } from '../data/fabricData';

// Helper function to find fabric by name (case-insensitive)
const findFabricByName = (fabricName) => {
  if (!fabricName) return null;
  return fabricData.fabrics.find(fabric => 
    fabric.name.toLowerCase() === fabricName.toLowerCase()
  );
};

const useFabricSelection = (initialFabricName = null) => {
  // Determine initial fabric: by name, by object, or default to Silk
  const getInitialFabric = () => {
    if (typeof initialFabricName === 'string') {
      return findFabricByName(initialFabricName) || fabricData.fabrics[2]; // Silk fallback
    }
    if (initialFabricName && typeof initialFabricName === 'object') {
      return initialFabricName;
    }
    return fabricData.fabrics[2]; // Default to Silk
  };

  const [currentFabric, setCurrentFabric] = useState(getInitialFabric());
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleFabricSelection = (fabric) => {
    setCurrentFabric(fabric);
  };

  return {
    currentFabric,
    isModalOpen,
    openModal,
    closeModal,
    handleFabricSelection
  };
};

export default useFabricSelection;
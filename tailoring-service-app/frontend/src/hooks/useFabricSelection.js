import { useState } from 'react';
import { fabricData } from '../data/fabricData';

const useFabricSelection = () => {
  const [currentFabric, setCurrentFabric] = useState(fabricData.fabrics[2]); // Default to Silk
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
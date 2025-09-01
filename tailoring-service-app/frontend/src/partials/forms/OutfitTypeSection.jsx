import OptionSelector from '../ui/OptionSelector';

const OutfitTypeSection = ({ selectedType, onTypeChange }) => {
  const outfitTypes = [
    { id: 'dress', label: 'Dress', image: 'https://placehold.co/64x64/e0e7ff/6366f1?text=Dress&font=roboto' },
    { id: 'blouse', label: 'Blouse', image: 'https://placehold.co/64x64/ecfdf5/22c55e?text=Blouse&font=roboto' },
    { id: 'skirt', label: 'Skirt', image: 'https://placehold.co/64x64/fef3c7/f59e0b?text=Skirt&font=roboto' },
    { id: 'trousers', label: 'Trousers', image: 'https://placehold.co/64x64/f3e8ff/a855f7?text=Pants&font=roboto' }
  ];

  return (
    <OptionSelector
      title="Choose Your Outfit Type"
      options={outfitTypes}
      selectedValue={selectedType}
      onSelect={onTypeChange}
      columns={4}
    />
  );
};

export default OutfitTypeSection;
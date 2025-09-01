import OptionSelector from '../ui/OptionSelector';

const StyleOptionsSection = ({ 
  currentConfig, 
  formData, 
  onStyleChange 
}) => {
  const sleeveOptions = [
    { id: 'cap', label: 'Cap Sleeve', image: 'https://placehold.co/64x64/ddd6fe/8b5cf6?text=Cap&font=roboto' },
    { id: 'long', label: 'Long Sleeve', image: 'https://placehold.co/64x64/dcfce7/16a34a?text=Long&font=roboto' },
    { id: 'short', label: 'Short Sleeve', image: 'https://placehold.co/64x64/fed7d7/f56565?text=Short&font=roboto' },
    { id: 'bell', label: 'Bell Sleeve', image: 'https://placehold.co/64x64/fdf2f8/ec4899?text=Bell&font=roboto' }
  ];

  const necklineOptions = [
    { id: 'v-neck', label: 'V-Neck', image: 'https://placehold.co/64x64/fee2e2/dc2626?text=V-Neck&font=roboto' },
    { id: 'round', label: 'Round Neck', image: 'https://placehold.co/64x64/eff6ff/2563eb?text=Round&font=roboto' },
    { id: 'sweetheart', label: 'Sweetheart', image: 'https://placehold.co/64x64/fef7cd/ca8a04?text=Heart&font=roboto' },
    { id: 'boat', label: 'Boat Neck', image: 'https://placehold.co/64x64/f0fdf4/15803d?text=Boat&font=roboto' }
  ];

  const corsetOptions = [
    { id: 'boned', label: 'Boned', image: 'https://placehold.co/64x64/f3e8ff/a855f7?text=Boned&font=roboto' },
    { id: 'overbust', label: 'Overbust', image: 'https://placehold.co/64x64/fdf2f8/ec4899?text=Over&font=roboto' },
    { id: 'underbust', label: 'Underbust', image: 'https://placehold.co/64x64/e0e7ff/6366f1?text=Under&font=roboto' }
  ];

  return (
    <div className="space-y-8">
      {/* Sleeve Style - Conditionally rendered */}
      {currentConfig.sections.includes('sleeves') && (
        <OptionSelector
          title="Sleeve Style"
          options={sleeveOptions}
          selectedValue={formData.sleeves}
          onSelect={(value) => onStyleChange('sleeves', value)}
          columns={4}
        />
      )}

      {/* Neckline - Conditionally rendered */}
      {currentConfig.sections.includes('neckline') && (
        <OptionSelector
          title="Neckline"
          options={necklineOptions}
          selectedValue={formData.neckline}
          onSelect={(value) => onStyleChange('neckline', value)}
          columns={4}
        />
      )}

      {/* Corset Style - Conditionally rendered */}
      {currentConfig.sections.includes('corset') && (
        <OptionSelector
          title="Corset Style"
          options={corsetOptions}
          selectedValue={formData.corset}
          onSelect={(value) => onStyleChange('corset', value)}
          columns={4}
        />
      )}
    </div>
  );
};

export default StyleOptionsSection;
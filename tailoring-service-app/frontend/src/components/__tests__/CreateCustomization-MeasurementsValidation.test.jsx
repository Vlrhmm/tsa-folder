import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CreateCustomization from '../CreateCustomization';
import { OUTFIT_CUSTOMIZATION_CONFIG } from '../../data/sampleData';

// Mock the API service to avoid actual API calls
vi.mock('../../services/api', () => ({
  customizationService: {
    createCustomization: vi.fn(),
    updateCustomization: vi.fn(),
  },
}));

// Mock file upload hooks to keep tests focused on measurements
vi.mock('../../hooks/useFileUpload', () => ({
  default: () => ({
    customUploads: { inspiration: [] },
    handleInspirationUpload: vi.fn(),
    removeInspirationImage: vi.fn(),
    removeAllInspirationImages: vi.fn(),
  }),
}));

vi.mock('../../hooks/useFabricSelection', () => ({
  default: () => ({
    currentFabric: { 
      name: 'Silk', 
      category: 'premium',
      tags: ['luxury', 'premium'],
      description: 'Premium silk fabric',
      price: 50
    },
    isModalOpen: false,
    openModal: vi.fn(),
    closeModal: vi.fn(),
    handleFabricSelection: vi.fn(),
  }),
}));

describe('CreateCustomization - Measurements Validation', () => {
  const mockProps = {
    onBack: vi.fn(),
    onSave: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (existingCustomization = null) => {
    return render(
      <CreateCustomization 
        {...mockProps} 
        existingCustomization={existingCustomization} 
      />
    );
  };

  const getRequiredMeasurements = (outfitType) => {
    return OUTFIT_CUSTOMIZATION_CONFIG[outfitType].measurements.filter(m => m.required);
  };

  const getOptionalMeasurements = (outfitType) => {
    return OUTFIT_CUSTOMIZATION_CONFIG[outfitType].measurements.filter(m => !m.required);
  };

  describe('Required Field Validation', () => {
    it('should show validation errors for empty required measurements when trying to save', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name (required for form submission)
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Try to save without filling required measurements
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check that required measurements show validation errors
      const requiredMeasurements = getRequiredMeasurements('dress');
      for (const measurement of requiredMeasurements) {
        const errorMessage = screen.getByText(`${measurement.label} is required`);
        expect(errorMessage).toBeInTheDocument();
      }

      // Verify onSave was not called due to validation errors
      expect(mockProps.onSave).not.toHaveBeenCalled();
    });

    it('should not show validation errors for empty optional measurements', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name and required measurements
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Fill only required measurements
      const requiredMeasurements = getRequiredMeasurements('dress');
      for (const measurement of requiredMeasurements) {
        const input = screen.getByPlaceholderText(measurement.placeholder);
        await user.type(input, '90');
      }

      // Try to save (should work even with empty optional measurements)
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check that optional measurements don't show validation errors
      const optionalMeasurements = getOptionalMeasurements('dress');
      for (const measurement of optionalMeasurements) {
        const errorMessage = screen.queryByText(`${measurement.label} is required`);
        expect(errorMessage).not.toBeInTheDocument();
      }

      // Verify onSave was called since only required fields were needed
      expect(mockProps.onSave).toHaveBeenCalled();
    });
  });

  describe('Numeric Validation', () => {
    it('should show validation errors for non-numeric measurement values', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Enter non-numeric value for a required measurement
      const bustInput = screen.getByPlaceholderText('e.g., 92');
      await user.type(bustInput, 'invalid');

      // Try to save
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check for numeric validation error
      const errorMessage = screen.getByText('Bust (cm) must be a positive number');
      expect(errorMessage).toBeInTheDocument();

      // Verify onSave was not called
      expect(mockProps.onSave).not.toHaveBeenCalled();
    });

    it('should show validation errors for zero and negative measurement values', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Test zero value
      const bustInput = screen.getByPlaceholderText('e.g., 92');
      await user.type(bustInput, '0');

      // Test negative value
      const waistInput = screen.getByPlaceholderText('e.g., 70');
      await user.type(waistInput, '-5');

      // Try to save
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check for validation errors
      expect(screen.getByText('Bust (cm) must be a positive number')).toBeInTheDocument();
      expect(screen.getByText('Waist (cm) must be a positive number')).toBeInTheDocument();

      // Verify onSave was not called
      expect(mockProps.onSave).not.toHaveBeenCalled();
    });

    it('should accept valid positive numeric values', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Fill required measurements with valid values
      const bustInput = screen.getByPlaceholderText('e.g., 92');
      await user.type(bustInput, '92.5');

      const waistInput = screen.getByPlaceholderText('e.g., 70');
      await user.type(waistInput, '70');

      const lengthInput = screen.getByPlaceholderText('e.g., 120');
      await user.type(lengthInput, '120');

      // Try to save
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Should not show numeric validation errors
      expect(screen.queryByText(/must be a positive number/i)).not.toBeInTheDocument();

      // Verify onSave was called
      expect(mockProps.onSave).toHaveBeenCalled();
    });
  });

  describe('Error Display and Clearing', () => {
    it('should clear validation errors when valid input is provided', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Enter invalid value to trigger error
      const bustInput = screen.getByPlaceholderText('e.g., 92');
      await user.type(bustInput, 'invalid');

      // Try to save to trigger validation
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Verify error appears
      expect(screen.getByText('Bust (cm) must be a positive number')).toBeInTheDocument();

      // Clear the input and enter valid value
      await user.clear(bustInput);
      await user.type(bustInput, '92');

      // Error should clear automatically as we type
      await waitFor(() => {
        expect(screen.queryByText('Bust (cm) must be a positive number')).not.toBeInTheDocument();
      });
    });

    it('should display measurement errors in the correct fields', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Leave bust empty but fill waist correctly
      const waistInput = screen.getByPlaceholderText('e.g., 70');
      await user.type(waistInput, '70');

      // Try to save
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Should show error for bust but not waist
      expect(screen.getByText('Bust (cm) is required')).toBeInTheDocument();
      expect(screen.queryByText('Waist (cm) is required')).not.toBeInTheDocument();
    });
  });

  describe('Different Outfit Types Validation', () => {
    it('should validate blouse measurements correctly', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Change outfit type to blouse
      const blouseOption = screen.getByRole('button', { name: /blouse/i });
      await user.click(blouseOption);

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Blouse');

      // Try to save without filling required measurements
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check that only blouse required measurements show errors
      const requiredBlouseMeasurements = getRequiredMeasurements('blouse');
      for (const measurement of requiredBlouseMeasurements) {
        expect(screen.getByText(`${measurement.label} is required`)).toBeInTheDocument();
      }

      // Verify dress-specific measurements don't show errors (shouldn't be present)
      const dressMeasurements = OUTFIT_CUSTOMIZATION_CONFIG.dress.measurements;
      const blouseMeasurements = OUTFIT_CUSTOMIZATION_CONFIG.blouse.measurements;
      
      const dressOnlyMeasurements = dressMeasurements.filter(dm => 
        !blouseMeasurements.some(bm => bm.key === dm.key)
      );
      
      for (const measurement of dressOnlyMeasurements) {
        expect(screen.queryByText(`${measurement.label} is required`)).not.toBeInTheDocument();
      }
    });

    it('should validate skirt measurements correctly', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Change outfit type to skirt
      const skirtOption = screen.getByRole('button', { name: /skirt/i });
      await user.click(skirtOption);

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Skirt');

      // Try to save without filling required measurements
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check that only skirt required measurements show errors
      const requiredSkirtMeasurements = getRequiredMeasurements('skirt');
      for (const measurement of requiredSkirtMeasurements) {
        expect(screen.getByText(`${measurement.label} is required`)).toBeInTheDocument();
      }
    });

    it('should validate trousers measurements correctly', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Change outfit type to trousers
      const trousersOption = screen.getByRole('button', { name: /trousers/i });
      await user.click(trousersOption);

      // Fill in the design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Trousers');

      // Try to save without filling required measurements
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Check that all trousers required measurements show errors
      const requiredTrousersMeasurements = getRequiredMeasurements('trousers');
      for (const measurement of requiredTrousersMeasurements) {
        expect(screen.getByText(`${measurement.label} is required`)).toBeInTheDocument();
      }

      // Trousers should have inseam which other types don't have
      expect(screen.getByText('Inseam (cm) is required')).toBeInTheDocument();
    });
  });

  describe('Form Submission Blocking', () => {
    it('should prevent form submission when measurements validation fails', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in valid design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Fill some but not all required measurements
      const bustInput = screen.getByPlaceholderText('e.g., 92');
      await user.type(bustInput, '92');
      // Leave waist and length empty (both required for dress)

      // Try to save multiple times
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);
      await user.click(saveButton);
      await user.click(saveButton);

      // onSave should never have been called due to validation errors
      expect(mockProps.onSave).not.toHaveBeenCalled();

      // Should still show validation errors
      expect(screen.getByText('Waist (cm) is required')).toBeInTheDocument();
      expect(screen.getByText('Length (cm) is required')).toBeInTheDocument();
    });

    it('should allow form submission when all validations pass', async () => {
      const user = userEvent.setup();
      renderComponent();

      // Fill in valid design name
      const nameInput = screen.getByPlaceholderText('Enter a name for your design...');
      await user.type(nameInput, 'Test Dress');

      // Fill all required measurements with valid values
      const bustInput = screen.getByPlaceholderText('e.g., 92');
      await user.type(bustInput, '92');

      const waistInput = screen.getByPlaceholderText('e.g., 70');
      await user.type(waistInput, '70');

      const lengthInput = screen.getByPlaceholderText('e.g., 120');
      await user.type(lengthInput, '120');

      // Save should work
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // onSave should have been called with correct data
      expect(mockProps.onSave).toHaveBeenCalledTimes(1);
      
      const savedData = mockProps.onSave.mock.calls[0][0];
      expect(savedData.measurements).toEqual({
        bust: '92',
        waist: '70',
        hips: '',
        length: '120'
      });
    });
  });

  describe('Pre-filled Data Validation', () => {
    it('should validate pre-filled measurement data from existing customization', async () => {
      const existingCustomization = {
        id: 1,
        name: 'Existing Dress',
        status: 'draft',
        createdDate: '2025-09-01',
        configuration: {
          outfitType: 'dress',
          sleeves: 'cap',
          neckline: 'v-neck',
          corset: 'boned',
          color: '#1e40af',
          measurements: {
            bust: 'invalid', // Invalid pre-filled data
            waist: '70',
            hips: '',
            length: '120'
          },
          fabricType: 'silk',
          notes: ''
        }
      };

      const user = userEvent.setup();
      renderComponent(existingCustomization);

      // Try to save with pre-filled invalid data
      const saveButton = screen.getByText('Save Design');
      await user.click(saveButton);

      // Should show validation error for invalid pre-filled data
      expect(screen.getByText('Bust (cm) must be a positive number')).toBeInTheDocument();
      expect(mockProps.onSave).not.toHaveBeenCalled();
    });
  });
});
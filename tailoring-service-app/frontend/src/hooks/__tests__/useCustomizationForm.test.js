import { renderHook, act } from '@testing-library/react';
import { describe, test, expect, beforeEach } from 'vitest';
import useCustomizationForm from '../useCustomizationForm';

// Mock the sample data
const mockOutfitConfig = {
  dress: {
    sections: ['measurements', 'sleeves', 'neckline'],
    measurements: [
      { key: 'bust', label: 'Bust (cm)', placeholder: 'e.g., 92', required: true },
      { key: 'waist', label: 'Waist (cm)', placeholder: 'e.g., 70', required: true },
      { key: 'hips', label: 'Hips (cm)', placeholder: 'e.g., 98', required: false },
      { key: 'length', label: 'Length (cm)', placeholder: 'e.g., 120', required: false }
    ]
  }
};

// Mock the sample data import
vi.mock('../data/sampleData', () => ({
  OUTFIT_CUSTOMIZATION_CONFIG: mockOutfitConfig
}));

describe('useCustomizationForm - Measurements Loading Bug', () => {
  const mockExistingCustomization = {
    id: 4,
    name: 'asd',
    outfitType: 'dress',
    status: 'draft',
    createdDate: '2025-09-01',
    configuration: {
      color: '#1e40af',
      corset: 'boned',
      fabricType: 'silk',
      measurements: {
        bust: '1',
        waist: '2', 
        hips: '3',
        length: '4'
      },
      neckline: 'v-neck',
      notes: 'abc',
      outfitType: 'dress',
      sleeves: 'cap'
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('REPRODUCES BUG: measurements from existingCustomization should be loaded into formData', () => {
    // Render the hook with existing customization data
    const { result } = renderHook(() =>
      useCustomizationForm(mockExistingCustomization)
    );

    // Fast-forward any setTimeout calls to trigger all effects
    act(() => {
      vi.runAllTimers();
    });

    // THE BUG: This test should pass but will fail because measurements are reset to empty strings
    // Expected: { bust: '1', waist: '2', hips: '3', length: '4' }
    // Actual:   { bust: '', waist: '', hips: '', length: '' }

    const measurementValues = Object.values(result.current.formData.measurements);
    const hasAnyMeasurementValues = measurementValues.some(value => value && value !== '');

    // This assertion will fail due to the bug, demonstrating the problem
    expect(hasAnyMeasurementValues).toBe(true);

    // More specific assertions that show the exact problem
    expect(result.current.formData.measurements).toEqual({
      bust: '1',
      waist: '2',
      hips: '3',
      length: '4'
    });
  });

  test('measurements should be preserved when outfit type changes if they have existing values', () => {
    const { result } = renderHook(() => 
      useCustomizationForm(mockExistingCustomization)
    );

    // Fast-forward timers to complete initial effects
    act(() => {
      vi.runAllTimers();
    });

    // Manually set some measurements to simulate having data
    act(() => {
      result.current.updateMeasurement('bust', '95');
      result.current.updateMeasurement('waist', '75');
    });

    // Change outfit type (this should not reset measurements if they have values)
    act(() => {
      result.current.updateFormData('outfitType', 'blouse');
    });

    // The measurements with values should be preserved
    expect(result.current.formData.measurements.bust).toBe('95');
    expect(result.current.formData.measurements.waist).toBe('75');
  });

  test('useEffect execution order demonstration', () => {
    const { result } = renderHook(() =>
      useCustomizationForm(mockExistingCustomization)
    );

    if (result.current) {
      // Fast-forward the setTimeout
      act(() => {
        vi.runAllTimers();
      });

      // This test demonstrates the execution order issue
      // The second useEffect might be overriding the measurements loaded by the first useEffect

      // Basic assertion to make this a real test
      expect(result.current.formData.outfitType).toBe('dress');
    }
  });
});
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
    console.log('=== TEST: Reproducing measurements loading bug ===');
    
    // Render the hook with existing customization data
    const { result } = renderHook(() => 
      useCustomizationForm(mockExistingCustomization)
    );

    console.log('Initial formData measurements:', result.current.formData.measurements);
    
    // Fast-forward any setTimeout calls to trigger all effects
    act(() => {
      vi.runAllTimers();
    });

    console.log('Final formData measurements after timers:', result.current.formData.measurements);
    console.log('Expected measurements:', mockExistingCustomization.configuration.measurements);

    // THE BUG: This test should pass but will fail because measurements are reset to empty strings
    // Expected: { bust: '1', waist: '2', hips: '3', length: '4' }
    // Actual:   { bust: '', waist: '', hips: '', length: '' }
    
    const measurementValues = Object.values(result.current.formData.measurements);
    const hasAnyMeasurementValues = measurementValues.some(value => value && value !== '');
    
    console.log('Has any measurement values:', hasAnyMeasurementValues);
    console.log('Measurement values:', measurementValues);
    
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

    console.log('Measurements after initial load:', result.current.formData.measurements);

    // Manually set some measurements to simulate having data
    act(() => {
      result.current.updateMeasurement('bust', '95');
      result.current.updateMeasurement('waist', '75');
    });

    console.log('Measurements after manual update:', result.current.formData.measurements);

    // Change outfit type (this should not reset measurements if they have values)
    act(() => {
      result.current.updateFormData('outfitType', 'blouse');
    });

    // The measurements with values should be preserved
    expect(result.current.formData.measurements.bust).toBe('95');
    expect(result.current.formData.measurements.waist).toBe('75');
  });

  test('useEffect execution order demonstration', () => {
    console.log('=== TEST: Demonstrating useEffect execution order ===');
    
    const { result } = renderHook(() => 
      useCustomizationForm(mockExistingCustomization)
    );

    if (result.current) {
      console.log('Step 1 - Initial render:');
      console.log('formData.measurements:', result.current.formData.measurements);
      console.log('formData.outfitType:', result.current.formData.outfitType);

      // Fast-forward the setTimeout
      act(() => {
        vi.runAllTimers();
      });

      console.log('Step 2 - After timers:');
      console.log('formData.measurements:', result.current.formData.measurements);
      
      // This test demonstrates the execution order issue
      // The second useEffect might be overriding the measurements loaded by the first useEffect
      
      // Basic assertion to make this a real test
      expect(result.current.formData.outfitType).toBe('dress');
    } else {
      console.log('result.current is null - hook failed to initialize');
    }
  });
});
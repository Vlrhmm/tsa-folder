import { renderHook, act } from '@testing-library/react';
import { describe, test, expect, beforeEach } from 'vitest';
import useFabricSelection from '../useFabricSelection';

// Mock fabric data
const mockFabricData = {
  fabrics: [
    {
      name: "Velvet",
      tags: ["Shiny", "Smooth", "Formal"],
      description: "A shiny and smooth fabric made from silk, rayon, and synthetic fibers. Silk velvet is a popular and expensive type.",
      image_link: "https://dummyimage.com/300x200/8B4513/FFFFFF.png&text=Velvet"
    },
    {
      name: "Jersey",
      tags: ["Stretchable", "Soft", "Comfortable"],
      description: "A knitted, stretchable, and soft-to-the-touch fabric created from materials like cotton and polyester.",
      image_link: "https://dummyimage.com/300x200/4682B4/FFFFFF.png&text=Jersey"
    },
    {
      name: "Silk",
      tags: ["Smooth", "Slippery", "Elegant"],
      description: "A natural protein fiber that is smooth and gives a royal and elegant look to clothing. Mulberry silk is the highest quality.",
      image_link: "https://dummyimage.com/300x200/FFD700/000000.png&text=Silk"
    },
    {
      name: "Wool",
      tags: ["Natural", "Warm", "Fire-resistant"],
      description: "A natural fabric derived from sheep's fleece. It holds heat well, making it ideal for winter wear.",
      image_link: "https://dummyimage.com/300x200/8B4513/FFFFFF.png&text=Wool"
    }
  ]
};

// Mock the fabric data import
vi.mock('../data/fabricData', () => ({
  fabricData: mockFabricData
}));

describe('useFabricSelection - Fabric Selection Bug', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('FIXED: defaults to Silk when no initial fabric provided, but accepts initial fabric when provided', () => {
    console.log('=== TEST: Fabric selection with and without initial data ===');
    
    // Test 1: No initial fabric provided (should default to Silk)
    const { result: defaultResult } = renderHook(() => useFabricSelection());
    console.log('Default fabric selection:', defaultResult.current.currentFabric.name);
    expect(defaultResult.current.currentFabric.name).toBe('Silk');
    expect(defaultResult.current.currentFabric).toEqual(mockFabricData.fabrics[2]);
    
    // Test 2: Initial fabric provided (should use provided fabric)
    const { result: customResult } = renderHook(() => useFabricSelection('Velvet'));
    console.log('Custom fabric selection:', customResult.current.currentFabric.name);
    expect(customResult.current.currentFabric.name).toBe('Velvet');
    expect(customResult.current.currentFabric).toEqual(mockFabricData.fabrics[0]);
    
    // FIXED: Now there IS a way to initialize with existing fabric selection
    // When editing a saved customization, the fabric will NOT reset to Silk
  });

  test('DEMONSTRATES: fabric selection resets on remount without persistence (expected behavior)', () => {
    console.log('=== TEST: Fabric reset behavior on remount ===');
    
    // Simulate a user flow where fabric was changed
    let { result, unmount } = renderHook(() => useFabricSelection());
    
    // User selects a different fabric (Wool)
    act(() => {
      result.current.handleFabricSelection(mockFabricData.fabrics[3]); // Wool
    });
    
    console.log('After user selection:', result.current.currentFabric.name);
    expect(result.current.currentFabric.name).toBe('Wool');
    
    // Unmount and remount (simulates navigating away and back WITHOUT saving)
    unmount();
    ({ result } = renderHook(() => useFabricSelection()));
    
    console.log('After component remount:', result.current.currentFabric.name);
    
    // EXPECTED: Fabric resets to Silk because no initial fabric was provided
    // This is now expected behavior - the component needs initial fabric data to preserve selection
    expect(result.current.currentFabric.name).toBe('Silk');
    
    // FIXED SCENARIO: If we provide initial fabric, it should preserve it
    unmount();
    ({ result } = renderHook(() => useFabricSelection('Wool')));
    console.log('After remount with initial fabric:', result.current.currentFabric.name);
    expect(result.current.currentFabric.name).toBe('Wool');
  });

  test('fabric selection functionality works correctly within a session', () => {
    console.log('=== TEST: Basic fabric selection functionality ===');
    
    const { result } = renderHook(() => useFabricSelection());
    
    // Initial state
    expect(result.current.currentFabric.name).toBe('Silk');
    expect(result.current.isModalOpen).toBe(false);
    
    // Open modal
    act(() => {
      result.current.openModal();
    });
    
    expect(result.current.isModalOpen).toBe(true);
    
    // Select different fabric
    act(() => {
      result.current.handleFabricSelection(mockFabricData.fabrics[0]); // Velvet
    });
    
    expect(result.current.currentFabric.name).toBe('Velvet');
    expect(result.current.currentFabric).toEqual(mockFabricData.fabrics[0]);
    
    // Close modal
    act(() => {
      result.current.closeModal();
    });
    
    expect(result.current.isModalOpen).toBe(false);
    expect(result.current.currentFabric.name).toBe('Velvet'); // Selection persists
  });

  test('FIXED: hook accepts initial fabric parameter correctly', () => {
    console.log('=== TEST: Hook accepts initial fabric parameter ===');
    
    const expectedInitialFabric = mockFabricData.fabrics[1]; // Jersey
    
    // Test with fabric object
    const { result: resultWithObject } = renderHook(() => useFabricSelection(expectedInitialFabric));
    expect(resultWithObject.current.currentFabric.name).toBe('Jersey');
    expect(resultWithObject.current.currentFabric).toEqual(expectedInitialFabric);
    
    // Test with fabric name string
    const { result: resultWithString } = renderHook(() => useFabricSelection('Wool'));
    expect(resultWithString.current.currentFabric.name).toBe('Wool');
    expect(resultWithString.current.currentFabric).toEqual(mockFabricData.fabrics[3]);
    
    // Test with invalid fabric name (should fallback to Silk)
    const { result: resultWithInvalid } = renderHook(() => useFabricSelection('NonExistentFabric'));
    expect(resultWithInvalid.current.currentFabric.name).toBe('Silk');
    
    console.log('Fabric with object param:', resultWithObject.current.currentFabric.name);
    console.log('Fabric with string param:', resultWithString.current.currentFabric.name);
    console.log('Fabric with invalid param (fallback):', resultWithInvalid.current.currentFabric.name);
  });

  test('FIXED: CreateCustomization preserves existing fabric data', () => {
    console.log('=== TEST: Integration with CreateCustomization component ===');
    
    // This test simulates the FIXED integration where:
    // 1. User loads an existing customization with fabric X
    // 2. useFabricSelection respects the initial fabric X
    // 3. User saves the customization, preserving their fabric choice
    
    // Simulate existing customization data (would come from saved data)
    const existingCustomizationFabric = {
      fabricType: 'wool',
      fabricName: 'Wool',
      // ... other saved data
    };
    
    // FIXED: Hook now accepts initial fabric data
    const { result } = renderHook(() => useFabricSelection(existingCustomizationFabric.fabricType));
    
    console.log('Existing customization fabric:', existingCustomizationFabric.fabricName);
    console.log('Hook initialized with fabric:', result.current.currentFabric.name);
    
    // FIXED: Hook respects existing customization data
    expect(result.current.currentFabric.name).toBe('Wool');
    expect(result.current.currentFabric.name).toBe(existingCustomizationFabric.fabricName);
    
    // FIXED: No data loss when the user saves without explicitly changing fabric
    // The saved customization will preserve the original 'Wool' fabric
  });
});
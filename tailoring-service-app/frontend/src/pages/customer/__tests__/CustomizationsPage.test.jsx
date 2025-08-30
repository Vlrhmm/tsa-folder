import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CustomizationsPage from '../CustomizationsPage';
import { customizationService } from '../../../services/api';

// Mock the API service
vi.mock('../../../services/api', () => ({
  customizationService: {
    getCustomizations: vi.fn(),
    deleteCustomization: vi.fn(),
  },
  transformBackendCustomization: vi.fn((item) => item),
}));

// Mock CustomizationCard to avoid complex rendering 
vi.mock('../../../partials/cards/CustomizationCard', () => ({
  default: ({ customization, onDelete }) => (
    <div data-testid="customization-card">
      <h3>{customization.name}</h3>
      <button onClick={() => onDelete(customization.id)}>Delete</button>
    </div>
  ),
}));

// Mock console.error to avoid noise in tests
const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('CustomizationsPage', () => {
  const mockProps = {
    onCreateNew: vi.fn(),
    onEdit: vi.fn(),
    onView: vi.fn(),
    onDelete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    consoleSpy.mockClear();
  });

  it('should show loading state initially', async () => {
    // Mock a delayed API response
    customizationService.getCustomizations.mockImplementationOnce(
      () => new Promise(resolve => setTimeout(() => resolve([]), 100))
    );

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    // Should show loading spinner and text
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/loading your customizations/i)).toBeInTheDocument();
  });

  it('should display customizations after successful API call', async () => {
    const mockCustomizations = [
      {
        id: 1,
        name: 'Evening Dress',
        status: 'draft',
        outfitType: 'dress',
        createdDate: '2025-08-20',
        lastModified: '2025-08-22',
        configuration: { color: '#1e40af' }
      },
      {
        id: 2,
        name: 'Business Blouse',
        status: 'completed',
        outfitType: 'blouse',
        createdDate: '2025-08-15',
        lastModified: '2025-08-18',
        configuration: { color: '#059669' }
      }
    ];

    customizationService.getCustomizations.mockResolvedValueOnce(mockCustomizations);

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Evening Dress')).toBeInTheDocument();
      expect(screen.getByText('Business Blouse')).toBeInTheDocument();
    });

    // Should not show loading state anymore
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByText(/loading your customizations/i)).not.toBeInTheDocument();
  });

  it('should show error state when API call fails', async () => {
    customizationService.getCustomizations.mockRejectedValueOnce(
      new Error('Network error')
    );

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText(/failed to load customizations/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('should retry loading when "Try Again" is clicked', async () => {
    // First call fails
    customizationService.getCustomizations
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce([]);

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText(/failed to load customizations/i)).toBeInTheDocument();
    });

    const tryAgainButton = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(tryAgainButton);

    // Should show loading again
    expect(screen.getByRole('status')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText(/failed to load customizations/i)).not.toBeInTheDocument();
    });

    expect(customizationService.getCustomizations).toHaveBeenCalledTimes(2);
  });

  it('should render empty state when no customizations exist', async () => {
    customizationService.getCustomizations.mockResolvedValueOnce([]);

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText(/no customizations found/i)).toBeInTheDocument();
      expect(screen.getByText(/you haven't created any customizations yet/i)).toBeInTheDocument();
      expect(screen.getByText(/create your first design/i)).toBeInTheDocument();
    });
  });

  it('should filter customizations by status', async () => {
    const mockCustomizations = [
      {
        id: 1,
        name: 'Draft Design',
        status: 'draft',
        outfitType: 'dress',
        configuration: { color: '#1e40af' }
      },
      {
        id: 2,
        name: 'Completed Design',
        status: 'completed',
        outfitType: 'blouse',
        configuration: { color: '#059669' }
      }
    ];

    customizationService.getCustomizations.mockResolvedValue(mockCustomizations);

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Draft Design')).toBeInTheDocument();
      expect(screen.getByText('Completed Design')).toBeInTheDocument();
    });

    // Click on "Drafts" filter
    const draftsFilter = screen.getByText('Drafts');
    fireEvent.click(draftsFilter);

    // Should call API with draft filter
    await waitFor(() => {
      expect(customizationService.getCustomizations).toHaveBeenCalledWith({ status: 'draft' });
    });
  });

  it('should handle delete functionality', async () => {
    const mockCustomizations = [
      {
        id: 1,
        name: 'Test Dress',
        status: 'draft',
        outfitType: 'dress',
        configuration: { color: '#000000' }
      }
    ];

    customizationService.getCustomizations.mockResolvedValueOnce(mockCustomizations);
    customizationService.deleteCustomization.mockResolvedValueOnce();

    // Mock window.confirm to return true
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Dress')).toBeInTheDocument();
    });

    // Find and click delete button in the mocked CustomizationCard
    const deleteButton = screen.getByRole('button', { name: 'Delete' });
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(customizationService.deleteCustomization).toHaveBeenCalledWith(1);
      expect(screen.queryByText('Test Dress')).not.toBeInTheDocument();
    });

    confirmSpy.mockRestore();
  });

  it('should call onCreateNew when create button is clicked', async () => {
    customizationService.getCustomizations.mockResolvedValueOnce([]);

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create new design/i })).toBeInTheDocument();
    });

    const createButton = screen.getByRole('button', { name: /create new design/i });
    fireEvent.click(createButton);

    expect(mockProps.onCreateNew).toHaveBeenCalledTimes(1);
  });

  it('should show appropriate empty state message for filtered results', async () => {
    // Mock different responses for different filter calls
    customizationService.getCustomizations
      .mockResolvedValueOnce([]) // initial call with no filter
      .mockResolvedValueOnce([]); // call after clicking drafts filter

    renderWithRouter(<CustomizationsPage {...mockProps} />);
    
    // Wait for initial load with "all" filter
    await waitFor(() => {
      expect(screen.getByText(/you haven't created any customizations yet/i)).toBeInTheDocument();
    });

    // Click on "Drafts" filter
    const draftsFilter = screen.getByRole('button', { name: 'Drafts' });
    fireEvent.click(draftsFilter);

    // Wait for the API call and check the message contains information about drafts
    await waitFor(() => {
      expect(screen.getByText(/no.*draft.*customizations found/i)).toBeInTheDocument();
    });
  });
});
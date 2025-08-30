import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('should render with default props', () => {
    render(<LoadingSpinner />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveAttribute('aria-label', 'Loading');
    
    // Check default classes are applied
    expect(spinner).toHaveClass('animate-spin', 'rounded-full', 'border-2');
    expect(spinner).toHaveClass('h-6', 'w-6'); // default md size
    expect(spinner).toHaveClass('text-blue-600'); // default blue color
  });

  it('should render different sizes correctly', () => {
    const { rerender } = render(<LoadingSpinner size="sm" />);
    expect(screen.getByRole('status')).toHaveClass('h-4', 'w-4');
    
    rerender(<LoadingSpinner size="md" />);
    expect(screen.getByRole('status')).toHaveClass('h-6', 'w-6');
    
    rerender(<LoadingSpinner size="lg" />);
    expect(screen.getByRole('status')).toHaveClass('h-8', 'w-8');
    
    rerender(<LoadingSpinner size="xl" />);
    expect(screen.getByRole('status')).toHaveClass('h-12', 'w-12');
  });

  it('should render different colors correctly', () => {
    const { rerender } = render(<LoadingSpinner color="blue" />);
    expect(screen.getByRole('status')).toHaveClass('text-blue-600');
    
    rerender(<LoadingSpinner color="gray" />);
    expect(screen.getByRole('status')).toHaveClass('text-gray-400');
    
    rerender(<LoadingSpinner color="white" />);
    expect(screen.getByRole('status')).toHaveClass('text-white');
    
    rerender(<LoadingSpinner color="red" />);
    expect(screen.getByRole('status')).toHaveClass('text-red-600');
    
    rerender(<LoadingSpinner color="green" />);
    expect(screen.getByRole('status')).toHaveClass('text-green-600');
  });

  it('should accept custom className', () => {
    render(<LoadingSpinner className="custom-spinner" />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('custom-spinner');
  });

  it('should include screen reader text', () => {
    render(<LoadingSpinner />);
    
    const srText = screen.getByText('Loading...');
    expect(srText).toBeInTheDocument();
    expect(srText).toHaveClass('sr-only');
  });

  it('should pass through additional props', () => {
    render(<LoadingSpinner data-testid="spinner" />);
    
    const spinner = screen.getByTestId('spinner');
    expect(spinner).toBeInTheDocument();
  });

  it('should have proper accessibility attributes', () => {
    render(<LoadingSpinner />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveAttribute('aria-label', 'Loading');
  });
});
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StatCard from '../../components/scheduler/StatCard';

describe('StatCard', () => {
  it('should render with correct title and value', () => {
    const title = 'Total TAs Assigned';
    const value = '78';
    
    render(<StatCard title={title} value={value} />);

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(value)).toBeInTheDocument();
  });

  it('should have the correct CSS classes for styling', () => {
    render(<StatCard title="Test Title" value="123" />);
    
    const card = screen.getByText('Test Title').closest('div');
    expect(card).toHaveClass('bg-white', 'p-6', 'rounded-lg', 'border', 'border-gray-200');
  });

  it('should render title with correct styling', () => {
    render(<StatCard title="Test Title" value="123" />);
    
    const title = screen.getByText('Test Title');
    expect(title).toHaveClass('text-sm', 'text-gray-600', 'mb-2');
  });

  it('should render value with correct styling', () => {
    render(<StatCard title="Test Title" value="123" />);
    
    const value = screen.getByText('123');
    expect(value).toHaveClass('text-4xl', 'font-bold', 'text-gray-800');
  });

  it('should handle different types of values', () => {
    const testCases = [
      { title: 'Count', value: '0' },
      { title: 'Percentage', value: '95.5%' },
      { title: 'Large Number', value: '1,234,567' },
      { title: 'Decimal', value: '2.3' },
    ];

    testCases.forEach(({ title, value }) => {
      const { unmount } = render(<StatCard title={title} value={value} />);
      
      expect(screen.getByText(title)).toBeInTheDocument();
      expect(screen.getByText(value)).toBeInTheDocument();
      
      unmount();
    });
  });
}); 
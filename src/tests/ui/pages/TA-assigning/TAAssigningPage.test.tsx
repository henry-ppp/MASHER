import React from 'react';
import { render, screen } from '@testing-library/react';
import TAAssigningPage from '@/app/ta-assigning/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-assigning',
}));

describe('TA Assigning Page', () => {
  it('renders the TA Assigning page', () => {
    render(<TAAssigningPage />);
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /ta scheduler - assign tas/i })).toBeInTheDocument();
  });
}); 
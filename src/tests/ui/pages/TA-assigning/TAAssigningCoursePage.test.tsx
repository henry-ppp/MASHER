import React from 'react';
import { render, screen } from '@testing-library/react';
import TAAssigningCoursePage from '@/app/ta-assigning/[courseId]/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-assigning/123',
  useParams: () => ({ courseId: '123' }),
}));

describe('TA Assigning Course Page', () => {
  it('renders the TA Assigning course page', () => {
    render(<TAAssigningCoursePage />);
    // Check that there are two headings with the same name
    const headings = screen.getAllByRole('heading', { name: /course not found/i });
    expect(headings).toHaveLength(2);
  });
}); 
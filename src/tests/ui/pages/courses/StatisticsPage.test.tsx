import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/courses/statistics',
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

import { render, screen } from '@testing-library/react';
import StatisticsPage from '@/app/courses/statistics/page';

describe('Statistics Course Page', () => {
  it('renders without crashing', () => {
    render(<StatisticsPage />);
    expect(screen.getByText(/loading statistics courses/i)).toBeInTheDocument();
  });
}); 
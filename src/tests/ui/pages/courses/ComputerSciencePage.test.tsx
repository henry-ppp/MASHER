import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/courses/computer-science',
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
import ComputerSciencePage from '@/app/courses/computer-science/page';

describe('Computer Science Course Page', () => {
  it('renders without crashing', () => {
    render(<ComputerSciencePage />);
    expect(screen.getByText(/loading computer science courses/i)).toBeInTheDocument();
  });
}); 
import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/courses/math',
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
import MathPage from '@/app/courses/math/page';

describe('Math Course Page', () => {
  it('renders without crashing', () => {
    render(<MathPage />);
    expect(screen.getByText(/loading mathematics courses/i)).toBeInTheDocument();
  });
}); 
import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/courses/physics',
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
import PhysicsPage from '@/app/courses/physics/page';

describe('Physics Course Page', () => {
  it('renders without crashing', () => {
    render(<PhysicsPage />);
    expect(screen.getByText(/loading physics courses/i)).toBeInTheDocument();
  });
}); 
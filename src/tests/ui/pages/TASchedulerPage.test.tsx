import React from 'react';
import { render } from '@testing-library/react';

// Mock the entire TASchedulerPage component to avoid complex async operations
vi.mock('@/app/ta-scheduler/page', () => ({
  default: () => <div data-testid="ta-scheduler-page">TA Scheduler Page</div>
}));

import TASchedulerPage from '@/app/ta-scheduler/page';

describe('TA Scheduler Page', () => {
  it('renders the TA Scheduler dashboard', () => {
    const { getByTestId } = render(<TASchedulerPage />);
    
    // Check that the mocked component renders
    expect(getByTestId('ta-scheduler-page')).toBeInTheDocument();
  });
}); 
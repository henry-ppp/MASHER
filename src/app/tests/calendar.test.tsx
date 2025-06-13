import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Calendar from '../components/Calendar';

describe('Calendar Component', () => {
  // Test 1: Basic Rendering
  test('renders calendar component', () => {
    render(<Calendar />);
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  // Test 2: View Controls
  test('renders view control buttons (Month, Week, Day)', () => {
    render(<Calendar />);
    expect(screen.getByText('Month')).toBeInTheDocument();
    expect(screen.getByText('Week')).toBeInTheDocument();
    expect(screen.getByText('Day')).toBeInTheDocument();
  });

  // Test 3: Navigation
  test('renders navigation buttons', () => {
    render(<Calendar />);
    expect(screen.getByLabelText('Previous')).toBeInTheDocument();
    expect(screen.getByLabelText('Next')).toBeInTheDocument();
    expect(screen.getByLabelText('Today')).toBeInTheDocument();
  });

  // Test 4: Event Display
  test('displays TA events correctly', () => {
    const mockEvents = [
      {
        title: 'TA Office Hours',
        start: new Date(2024, 2, 20, 10, 0),
        end: new Date(2024, 2, 20, 11, 0),
      }
    ];
    render(<Calendar events={mockEvents} />);
    expect(screen.getByText('TA Office Hours')).toBeInTheDocument();
  });

  // Test 5: Event Creation
  test('allows creating new events', () => {
    render(<Calendar />);
    const createButton = screen.getByText('Create Event');
    expect(createButton).toBeInTheDocument();
    // Add more specific tests for event creation modal/form
  });
}); 
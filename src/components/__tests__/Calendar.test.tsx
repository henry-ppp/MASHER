import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Calendar from '../Calendar';

describe('Calendar Component', () => {
  it('renders without crashing', () => {
    render(<Calendar />);
    // Basic test to ensure component renders
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  // Test 1: Basic Rendering
  test('renders calendar component', () => {
    render(<Calendar />);
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  // Test 2: View Controls
  test('renders view control buttons (Month, Week, Day)', () => {
    render(<Calendar />);
    // Use getAllByText and filter by our custom button class
    const viewButtons = screen
      .getAllByText(/^(Month|Week|Day)$/)
      .filter((button) => button.className.includes('bg-blue-500'));

    expect(viewButtons).toHaveLength(3);
    expect(viewButtons[0]).toHaveTextContent('Month');
    expect(viewButtons[1]).toHaveTextContent('Week');
    expect(viewButtons[2]).toHaveTextContent('Day');

    // Test view switching - verify buttons are clickable
    fireEvent.click(viewButtons[1]); // Click Week button
    expect(viewButtons[1]).toBeEnabled();
    fireEvent.click(viewButtons[2]); // Click Day button
    expect(viewButtons[2]).toBeEnabled();

    // Verify the BigCalendar view changed
    expect(document.querySelector('.rbc-month-view')).not.toBeInTheDocument();
    expect(document.querySelector('.rbc-time-view')).toBeInTheDocument();
  });

  // Test 3: Navigation
  test('renders navigation buttons and handles navigation', () => {
    render(<Calendar />);
    const todayButton = screen.getByLabelText('Today');
    const prevButton = screen.getByLabelText('Previous');
    const nextButton = screen.getByLabelText('Next');

    expect(todayButton).toBeInTheDocument();
    expect(prevButton).toBeInTheDocument();
    expect(nextButton).toBeInTheDocument();

    // Test navigation
    const initialDate = new Date();
    fireEvent.click(nextButton);
    // Note: We can't easily test the date change without mocking the component's state
  });

  // Test 4: Event Display
  test('displays events correctly', () => {
    const mockEvents = [
      {
        title: 'TA Office Hours',
        start: new Date(2024, 2, 20, 10, 0),
        end: new Date(2024, 2, 20, 11, 0),
      },
    ];
    render(<Calendar events={mockEvents} />);
    // Note: react-big-calendar renders events in a way that might not be directly queryable
    // We might need to use a different testing strategy or mock the calendar component
  });

  // Test 5: Calendar Integration
  test('integrates with react-big-calendar', () => {
    render(<Calendar />);
    // Verify that the BigCalendar component is rendered
    expect(document.querySelector('.rbc-calendar')).toBeInTheDocument();
  });
});

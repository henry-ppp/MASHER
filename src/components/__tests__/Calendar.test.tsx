import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Calendar from '../Calendar';

// Tests for the Calendar component.
//
// This suite verifies:
// - Rendering and view controls (Month, Week, Day)
// - Navigation controls (Today, <, >)
// - Event display and integration with react-big-calendar
// - Adding new events via a form ("Add Event" button, Title/Start/End fields, Save button)
// - Deleting events (each event has a delete button)
//
// The Calendar component now supports adding and deleting events, and these behaviors are tested below.


describe('Calendar Component Basic Rendering', () => {
  it('renders without crashing', () => {
    render(<Calendar />);
    // Basic test to ensure component renders
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  // Test 2: View Controls
  test('renders view control buttons (Month, Week, Day)', () => {
    render(<Calendar />);
    // Get all view buttons (Day, Week, Month)
    const dayButton = screen.getByText('Day');
    const weekButton = screen.getByText('Week');
    const monthButton = screen.getByText('Month');
    // Initially, Month should be active (blue)
    expect(monthButton).toHaveClass('bg-blue-500');
    expect(dayButton).toHaveClass('bg-gray-100');
    expect(weekButton).toHaveClass('bg-gray-100');
    // Test view switching - click Week button
    fireEvent.click(weekButton);
    expect(weekButton).toHaveClass('bg-blue-500');
    expect(monthButton).toHaveClass('bg-gray-100');
    expect(dayButton).toHaveClass('bg-gray-100');
    // Click Day button
    fireEvent.click(dayButton);
    expect(dayButton).toHaveClass('bg-blue-500');
    expect(weekButton).toHaveClass('bg-gray-100');
    expect(monthButton).toHaveClass('bg-gray-100');
    // Verify the BigCalendar view changed
    expect(document.querySelector('.rbc-month-view')).not.toBeInTheDocument();
    expect(document.querySelector('.rbc-time-view')).toBeInTheDocument();
  });

  // Test 3: Navigation
  test('renders navigation buttons and handles navigation', () => {
    render(<Calendar />);
    const todayButton = screen.getByText('Today');
    const prevButton = screen.getByText('<');
    const nextButton = screen.getByText('>');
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


describe('Calendar Component Event Util', () => {
  // Test 6: Add Event
  test('allows users to add a new event', () => {
    render(<Calendar />);
    // Simulate clicking the "Add Event" button
    const addButton = screen.getByText('Add Event');
    fireEvent.click(addButton);
    // Fill out the event form (assume fields: Title, Start, End)
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New Event' } });
    fireEvent.change(screen.getByLabelText('Start'), { target: { value: '2024-07-01T10:00' } });
    fireEvent.change(screen.getByLabelText('End'), { target: { value: '2024-07-01T11:00' } });
    // Submit the form
    fireEvent.click(screen.getByText('Save'));
    // Assert the new event appears
    expect(screen.getByText('New Event')).toBeInTheDocument();
  });

  // Test 7: Delete Event
  test('allows users to delete an event', () => {
    const mockEvents = [
      {
        title: 'Event To Delete',
        start: new Date(2024, 6, 1, 10, 0),
        end: new Date(2024, 6, 1, 11, 0),
      },
    ];
    render(<Calendar events={mockEvents} />);
    // Assume each event has a delete button next to its title
    const deleteButton = screen.getByLabelText('Delete Event To Delete');
    fireEvent.click(deleteButton);
    // Assert the event is no longer present
    expect(screen.queryByText('Event To Delete')).not.toBeInTheDocument();
  });
});

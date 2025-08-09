import React from 'react';
import { render, screen, act } from '@testing-library/react';
import WeeklyAvailabilityForm from '@/components/ta-application-workflow/weekly-availabilty-form/WeeklyAvailabilityForm';
import { validateWeeklyAvailability } from '@/lib/ta-workflow/validation';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('WeeklyAvailabilityForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(JSON.stringify({ roles: ['student'] }));
  });

  it('renders the form with correct title', async () => {
    await act(async () => {
      render(<WeeklyAvailabilityForm />);
    });
    expect(screen.getByText('Weekly Availability')).toBeInTheDocument();
  });

  it('renders quick selection tools', async () => {
    await act(async () => {
      render(<WeeklyAvailabilityForm />);
    });
    expect(screen.getByText('Mark All Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Mark All Available')).toBeInTheDocument();
    expect(screen.getByText('Clear All')).toBeInTheDocument();
  });

  it('renders day headers', async () => {
    await act(async () => {
      render(<WeeklyAvailabilityForm />);
    });
    expect(screen.getByText('Monday')).toBeInTheDocument();
    expect(screen.getByText('Tuesday')).toBeInTheDocument();
    expect(screen.getByText('Wednesday')).toBeInTheDocument();
    expect(screen.getByText('Thursday')).toBeInTheDocument();
    expect(screen.getByText('Friday')).toBeInTheDocument();
    expect(screen.getByText('Saturday')).toBeInTheDocument();
    expect(screen.getByText('Sunday')).toBeInTheDocument();
  });

  it('renders time slots', async () => {
    await act(async () => {
      render(<WeeklyAvailabilityForm />);
    });
    // Check for time labels
    expect(screen.getByText('8:00 AM')).toBeInTheDocument();
    expect(screen.getByText('8:30 AM')).toBeInTheDocument();
  });

  it('accepts initial data prop', async () => {
    const initialData = {
      availability: [
        { id: "monday-9-0", day: "Monday", time: "09:00 - 09:30", selected: true },
        { id: "monday-9-30", day: "Monday", time: "09:30 - 10:00", selected: false },
      ]
    };
    
    await act(async () => {
      render(<WeeklyAvailabilityForm data={initialData} />);
    });
    
    // The component renders time slots as divs, not checkboxes
    // So we check for the presence of the component elements instead
    expect(screen.getByText('Weekly Availability')).toBeInTheDocument();
    // Check that Monday appears in the day headers (there are multiple Monday elements)
    const mondayElements = screen.getAllByText('Monday');
    expect(mondayElements.length).toBeGreaterThan(0);
  });

  it('renders with proper styling classes', async () => {
    await act(async () => {
      render(<WeeklyAvailabilityForm />);
    });
    
    // Check for styling classes by finding an element with the space-y-6 class
    const containerWithSpaceY6 = document.querySelector(".space-y-6");
    expect(containerWithSpaceY6).toBeInTheDocument();
    
    // Check for day containers
    const dayContainers = screen.getAllByText(/Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday/);
    expect(dayContainers.length).toBeGreaterThan(0);
  });

  it('renders default time slots if availability is an empty array', async () => {
    const initialData = { availability: [] };
    await act(async () => {
      render(<WeeklyAvailabilityForm data={initialData} />);
    });
    // Should render time slots (not checkboxes)
    expect(screen.getByText('Monday')).toBeInTheDocument();
    expect(screen.getByText('8:00 AM')).toBeInTheDocument();
  });

  it('renders default time slots if availability is an empty object', async () => {
    const initialData = { availability: {} };
    await act(async () => {
      render(<WeeklyAvailabilityForm data={initialData} />);
    });
    // Should render time slots (not checkboxes)
    expect(screen.getByText('Monday')).toBeInTheDocument();
    expect(screen.getByText('8:00 AM')).toBeInTheDocument();
  });
});

describe("validateWeeklyAvailability (backend validation)", () => {
  it("returns error if duplicate slot IDs are present", () => {
    const data = {
      availability: {
        "monday-9-0": { id: "monday-9-0", day: "Monday", time: "09:00 - 09:30", selected: true },
        "monday-9-0-dup": { id: "monday-9-0", day: "Monday", time: "09:00 - 09:30", selected: true },
      }
    };
    const result = validateWeeklyAvailability(data);
    expect(result.errors).toContain("Duplicate time slot entries are not allowed");
    expect(result.isValid).toBe(false);
  });

  it("returns error if invalid slot IDs are present", () => {
    const data = {
      availability: {
        "invalid-slot": { id: "invalid-slot", day: "Monday", time: "09:00 - 09:30", selected: true },
      }
    };
    const result = validateWeeklyAvailability(data);
    expect(result.errors).toContain("Invalid time slot(s) selected");
    expect(result.isValid).toBe(false);
  });

  it("passes for valid, unique slot IDs", () => {
    const data = {
      availability: {
        "monday-9-0": { id: "monday-9-0", day: "Monday", time: "09:00 - 09:30", selected: true },
        "monday-9-30": { id: "monday-9-30", day: "Monday", time: "09:30 - 10:00", selected: true },
      }
    };
    const result = validateWeeklyAvailability(data);
    expect(result.errors).toHaveLength(0);
    expect(result.isValid).toBe(true);
  });
});

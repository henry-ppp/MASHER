import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import DomainPreferencesSection from "../../../components/ta-application-workflow/applications-preferences/DomainPreferencesSection";

// Mock fetch
global.fetch = vi.fn();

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

describe("DomainPreferencesSection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
  });

  it("renders the section title", () => {
    render(<DomainPreferencesSection />);
    expect(screen.getByText(/course preferences \(optional\)/i)).toBeInTheDocument();
  });

  it("shows loading state initially", () => {
    // Mock fetch to never resolve, keeping component in loading state
    vi.mocked(fetch).mockImplementation(() =>
      new Promise(() => {
        // Never resolve - keeps component in loading state
      })
    );

    render(<DomainPreferencesSection />);
    expect(screen.getByText("Loading available courses...")).toBeInTheDocument();
  });

  it("shows error state when API fails", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('Failed to fetch courses'));

    render(<DomainPreferencesSection />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading courses/i)).toBeInTheDocument();
    });
  });

  it("renders search input when courses are loaded", async () => {
    const mockCourses = [
      {
        id: '1',
        code: 'CPSC 110',
        title: 'Computation, Programs, and Programming',
        description: 'Introduction to programming',
        displayName: 'CPSC 110 - Computation, Programs, and Programming'
      }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    render(<DomainPreferencesSection />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });
  });

  it("allows selecting courses from search", async () => {
    const mockCourses = [
      {
        id: '1',
        code: 'CPSC 110',
        title: 'Computation, Programs, and Programming',
        description: 'Introduction to programming',
        displayName: 'CPSC 110 - Computation, Programs, and Programming'
      }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    fireEvent.change(searchInput, { target: { value: 'CPSC' } });

    await waitFor(() => {
      expect(screen.getByText('CPSC 110')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('CPSC 110'));

    expect(mockOnChange).toHaveBeenCalledWith({
      domains: ['CPSC 110 - Computation, Programs, and Programming'],
      preferredCourses: ['1'],
      courseDisplayNames: ['CPSC 110 - Computation, Programs, and Programming'],
      coursePriorities: ['1']
    });
  });

  it("prevents selecting more than 3 courses", async () => {
    const mockCourses = [
      { id: '1', code: 'CPSC 110', title: 'Course 1', description: 'Desc 1', displayName: 'Course 1' },
      { id: '2', code: 'CPSC 121', title: 'Course 2', description: 'Desc 2', displayName: 'Course 2' },
      { id: '3', code: 'CPSC 210', title: 'Course 3', description: 'Desc 3', displayName: 'Course 3' },
      { id: '4', code: 'CPSC 221', title: 'Course 4', description: 'Desc 4', displayName: 'Course 4' }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    // Select 3 courses
    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    
    // Select first course
    fireEvent.change(searchInput, { target: { value: 'Course 1' } });
    await waitFor(() => expect(screen.getByText('Course 1')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Course 1'));

    // Select second course
    fireEvent.change(searchInput, { target: { value: 'Course 2' } });
    await waitFor(() => expect(screen.getByText('Course 2')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Course 2'));

    // Select third course
    fireEvent.change(searchInput, { target: { value: 'Course 3' } });
    await waitFor(() => expect(screen.getByText('Course 3')).toBeInTheDocument());
    fireEvent.click(screen.getByText('Course 3'));

    // Check that search input is hidden when 3 courses are selected
    expect(screen.getByText(/maximum 3 courses selected/i)).toBeInTheDocument();
  });

  it("allows removing selected courses", async () => {
    const mockCourses = [
      {
        id: '1',
        code: 'CPSC 110',
        title: 'Computation, Programs, and Programming',
        description: 'Introduction to programming',
        displayName: 'CPSC 110 - Computation, Programs, and Programming'
      }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    const mockOnChange = vi.fn();
    render(<DomainPreferencesSection onChange={mockOnChange} />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    // Select a course
    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    fireEvent.change(searchInput, { target: { value: 'CPSC' } });
    await waitFor(() => expect(screen.getByText('CPSC 110')).toBeInTheDocument());
    fireEvent.click(screen.getByText('CPSC 110'));

    // Remove the course
    const removeButton = screen.getByTitle('Remove course');
    fireEvent.click(removeButton);

    expect(mockOnChange).toHaveBeenCalledWith({
      domains: [],
      preferredCourses: [],
      courseDisplayNames: [],
      coursePriorities: []
    });
  });

  it("displays selected courses with priority numbers", async () => {
    const mockCourses = [
      {
        id: '1',
        code: 'CPSC 110',
        title: 'Computation, Programs, and Programming',
        description: 'Introduction to programming',
        displayName: 'CPSC 110 - Computation, Programs, and Programming'
      }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    render(<DomainPreferencesSection />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    // Select a course
    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    fireEvent.change(searchInput, { target: { value: 'CPSC' } });
    await waitFor(() => expect(screen.getByText('CPSC 110')).toBeInTheDocument());
    fireEvent.click(screen.getByText('CPSC 110'));

    // Check that the course is displayed with priority number
    expect(screen.getByText('1')).toBeInTheDocument(); // Priority number
    expect(screen.getByText('CPSC 110')).toBeInTheDocument(); // Course code
  });

  it("works without onChange prop", async () => {
    const mockCourses = [
      {
        id: '1',
        code: 'CPSC 110',
        title: 'Computation, Programs, and Programming',
        description: 'Introduction to programming',
        displayName: 'CPSC 110 - Computation, Programs, and Programming'
      }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    render(<DomainPreferencesSection />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    // Should not crash when selecting a course without onChange
    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    fireEvent.change(searchInput, { target: { value: 'CPSC' } });
    await waitFor(() => expect(screen.getByText('CPSC 110')).toBeInTheDocument());
    fireEvent.click(screen.getByText('CPSC 110'));

    // Should display the selected course
    expect(screen.getByText('CPSC 110')).toBeInTheDocument();
  });

  it("filters courses based on search term", async () => {
    const mockCourses = [
      { id: '1', code: 'CPSC 110', title: 'Programming', description: 'Intro to programming', displayName: 'CPSC 110 - Programming' },
      { id: '2', code: 'MATH 100', title: 'Calculus', description: 'Calculus course', displayName: 'MATH 100 - Calculus' }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    render(<DomainPreferencesSection />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    
    // Search for CPSC
    fireEvent.change(searchInput, { target: { value: 'CPSC' } });
    await waitFor(() => {
      expect(screen.getByText('CPSC 110')).toBeInTheDocument();
      expect(screen.queryByText('MATH 100')).not.toBeInTheDocument();
    });

    // Search for MATH
    fireEvent.change(searchInput, { target: { value: 'MATH' } });
    await waitFor(() => {
      expect(screen.getByText('MATH 100')).toBeInTheDocument();
      expect(screen.queryByText('CPSC 110')).not.toBeInTheDocument();
    });
  });

  it("shows no results message when search has no matches", async () => {
    const mockCourses = [
      { id: '1', code: 'CPSC 110', title: 'Programming', description: 'Intro to programming', displayName: 'CPSC 110 - Programming' }
    ];

    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      redirected: false,
      type: 'default',
      url: '',
      json: () => Promise.resolve(mockCourses)
    } as Response);

    render(<DomainPreferencesSection />);

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/search for courses/i)).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search for courses/i);
    fireEvent.change(searchInput, { target: { value: 'NONEXISTENT' } });

    await waitFor(() => {
      expect(screen.getByText(/no courses found matching/i)).toBeInTheDocument();
    });
  });
});

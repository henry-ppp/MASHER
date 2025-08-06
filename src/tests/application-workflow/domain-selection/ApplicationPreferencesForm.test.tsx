import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import ApplicationPreferencesForm from "../../../components/ta-application-workflow/applications-preferences/ApplicationPreferencesForm";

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

describe("ApplicationPreferencesForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
  });

  it("renders the term selection section", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText(/select the term you would like to apply for ta positions/i)).toBeInTheDocument();
  });

  it("shows loading state for terms initially", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText("Loading available terms...")).toBeInTheDocument();
  });

  it("shows loading state for courses initially", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText("Loading available courses...")).toBeInTheDocument();
  });

  it("renders course preferences section", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText(/course preferences \(optional\)/i)).toBeInTheDocument();
  });

  it("shows course preferences description", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    render(<ApplicationPreferencesForm />);
    expect(screen.getByText(/please rank your top 3 preferred courses for ta positions/i)).toBeInTheDocument();
  });

  it("renders with proper form structure", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    render(<ApplicationPreferencesForm />);
    
    // Check for the main sections
    expect(screen.getByText(/select the term you would like to apply for ta positions/i)).toBeInTheDocument();
    expect(screen.getByText(/course preferences \(optional\)/i)).toBeInTheDocument();
  });

  it("shows error state when terms API fails", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('Failed to fetch terms'));
    render(<ApplicationPreferencesForm />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading terms/i)).toBeInTheDocument();
    });
  });

  it("shows error state when courses API fails", async () => {
    // Mock terms API to succeed but courses API to fail
    vi.mocked(fetch).mockImplementation((url) => {
      if (url === '/api/terms/available') {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve([])
        } as Response);
      } else {
        return Promise.reject(new Error('Failed to fetch courses'));
      }
    });
    
    render(<ApplicationPreferencesForm />);
    
    await waitFor(() => {
      expect(screen.getByText(/error loading courses/i)).toBeInTheDocument();
    });
  });

  it("renders terms when API succeeds", async () => {
    const mockTerms = [
      { id: '1', code: '2024W1', name: 'Winter Term 1', displayName: 'Winter Term 1', startDate: '2024-09-01', endDate: '2024-12-27' },
      { id: '2', code: '2024W2', name: 'Winter Term 2', displayName: 'Winter Term 2', startDate: '2025-01-01', endDate: '2025-04-30' }
    ];
    
    vi.mocked(fetch).mockImplementation((url) => {
      if (url === '/api/terms/available') {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve(mockTerms)
        } as Response);
      } else {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve([])
        } as Response);
      }
    });
    
    render(<ApplicationPreferencesForm />);
    
    await waitFor(() => {
      expect(screen.getByText('Winter Term 1')).toBeInTheDocument();
      expect(screen.getByText('Winter Term 2')).toBeInTheDocument();
    });
  });

  it("calls onChange when term is selected", async () => {
    const mockTerms = [
      { id: '1', code: '2024W1', name: 'Winter Term 1', displayName: 'Winter Term 1', startDate: '2024-09-01', endDate: '2024-12-27' }
    ];
    
    vi.mocked(fetch).mockImplementation((url) => {
      if (url === '/api/terms/available') {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve(mockTerms)
        } as Response);
      } else {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve([])
        } as Response);
      }
    });
    
    const mockOnChange = vi.fn();
    render(<ApplicationPreferencesForm onChange={mockOnChange} />);
    
    await waitFor(() => {
      expect(screen.getByText('Winter Term 1')).toBeInTheDocument();
    });
    
    const termRadio = screen.getByDisplayValue('2024W1');
    await userEvent.click(termRadio);
    
    expect(mockOnChange).toHaveBeenCalledWith({ domains: [], preferredTerms: ['2024W1'] });
  });

  it("works without onChange prop", async () => {
    const mockTerms = [
      { id: '1', code: '2024W1', name: 'Winter Term 1', displayName: 'Winter Term 1', startDate: '2024-09-01', endDate: '2024-12-27' }
    ];
    
    vi.mocked(fetch).mockImplementation((url) => {
      if (url === '/api/terms/available') {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve(mockTerms)
        } as Response);
      } else {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve([])
        } as Response);
      }
    });
    
    render(<ApplicationPreferencesForm />);
    
    await waitFor(() => {
      expect(screen.getByText('Winter Term 1')).toBeInTheDocument();
    });
    
    const termRadio = screen.getByDisplayValue('2024W1');
    await userEvent.click(termRadio);
    
    // Should not throw error when onChange is not provided
    expect(termRadio).toBeChecked();
  });

  it("renders with data prop", () => {
    vi.mocked(fetch).mockImplementation(() => new Promise(() => {})); // Never resolve
    const data = {
      domains: ["CPSC 110", "MATH 100"],
      preferredTerms: ["2024W1"]
    };
    render(<ApplicationPreferencesForm data={data} />);
    
    // Check that the form renders with the data
    expect(screen.getByText(/select the term you would like to apply for ta positions/i)).toBeInTheDocument();
    expect(screen.getByText(/course preferences \(optional\)/i)).toBeInTheDocument();
  });

  it("combines domain and term data in onChange calls", async () => {
    const mockTerms = [
      { id: '1', code: '2024W1', name: 'Winter Term 1', displayName: 'Winter Term 1', startDate: '2024-09-01', endDate: '2024-12-27' }
    ];
    
    vi.mocked(fetch).mockImplementation((url) => {
      if (url === '/api/terms/available') {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve(mockTerms)
        } as Response);
      } else if (url.includes('/api/courses')) {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve([{ id: '1', code: 'CPSC 110', title: 'Programming', description: 'Intro to programming', displayName: 'CPSC 110 - Programming' }])
        } as Response);
      } else {
        return Promise.resolve({
          ok: true,
          status: 200,
          statusText: 'OK',
          headers: new Headers(),
          redirected: false,
          type: 'default',
          url: '',
          json: () => Promise.resolve([])
        } as Response);
      }
    });
    
    const mockOnChange = vi.fn();
    render(<ApplicationPreferencesForm onChange={mockOnChange} />);
    
    await waitFor(() => {
      expect(screen.getByText('Winter Term 1')).toBeInTheDocument();
    });
    
    const termRadio = screen.getByDisplayValue('2024W1');
    await userEvent.click(termRadio);
    
    expect(mockOnChange).toHaveBeenCalledWith({ domains: [], preferredTerms: ['2024W1'] });
  });
});

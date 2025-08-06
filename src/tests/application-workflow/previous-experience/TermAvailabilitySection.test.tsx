import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import TermAvailabilitySection from "../../../components/ta-application-workflow/previous-experience/TermAvailabilitySection";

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

describe("TermAvailabilitySection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
    
    // Mock successful API responses
    (global.fetch as any).mockImplementation((url: string) => {
      if (url.includes('/api/ta-workflow/load-all-applications')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ applications: [] }),
        });
      }
      if (url.includes('/api/terms/available')) {
        return Promise.resolve({
          ok: true,
          json: async () => ([
            { id: '1', code: '2024W1', name: 'Winter Term 1', displayName: 'Winter Term 1' },
            { id: '2', code: '2024W2', name: 'Winter Term 2', displayName: 'Winter Term 2' },
            { id: '3', code: '2024S1', name: 'Summer Term 1', displayName: 'Summer Term 1' },
            { id: '4', code: '2024S2', name: 'Summer Term 2', displayName: 'Summer Term 2' },
          ]),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({}),
      });
    });
  });

  it("renders the term availability heading", async () => {
    render(<TermAvailabilitySection />);
    
    // Wait for the component to finish loading
    await waitFor(() => {
      expect(screen.getByText(/select the term you would like to apply for ta positions/i)).toBeInTheDocument();
    });
  });

  it("shows loading state initially", () => {
    render(<TermAvailabilitySection />);
    expect(screen.getByText(/loading available terms/i)).toBeInTheDocument();
  });

  it("renders radio buttons for all four terms after loading", async () => {
    render(<TermAvailabilitySection />);
    
    // Wait for the component to finish loading and radio buttons to appear
    await waitFor(() => {
      const radioButtons = screen.getAllByRole("radio");
      expect(radioButtons).toHaveLength(4);
    });
  });

  it("renders all four term options with correct names", async () => {
    render(<TermAvailabilitySection />);
    
    // Wait for the component to finish loading
    await waitFor(() => {
      expect(screen.getByText("Winter Term 1")).toBeInTheDocument();
      expect(screen.getByText("Winter Term 2")).toBeInTheDocument();
      expect(screen.getByText("Summer Term 1")).toBeInTheDocument();
      expect(screen.getByText("Summer Term 2")).toBeInTheDocument();
    });
  });



  it("renders with value prop and displays correct checked term", async () => {
    const mockData = {
      preferredTerms: ["2024W1"]
    };
    
    render(<TermAvailabilitySection value={mockData.preferredTerms} />);
    
    // Wait for the component to finish loading
    await waitFor(() => {
      expect(screen.getByDisplayValue("2024W1")).toBeInTheDocument();
    });
    
    // Check that the correct term is selected
    expect(screen.getByDisplayValue("2024W1")).toBeChecked();
  });
});

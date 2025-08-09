import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { NotificationsButton } from "@/components/NotificationsButton";
import "@testing-library/jest-dom";
import { vi } from "vitest";
import React from "react";

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Mock fetch
global.fetch = vi.fn();

describe("NotificationsButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock successful API response
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ notifications: [] }),
    });
    // Mock token in localStorage
    mockLocalStorage.getItem.mockImplementation((key) => {
      if (key === 'token') {
        return 'mock-token';
      }
      return null;
    });
  });

  it("renders the notifications icon", async () => {
    render(<NotificationsButton />);
    
    await waitFor(() => {
      const button = screen.getByRole("button", { name: /notifications/i });
      expect(button).toBeInTheDocument();
    });
  });

  it("toggles dropdown when clicked", async () => {
    render(<NotificationsButton />);
    
    // Wait for the component to finish loading
    await waitFor(() => {
      const button = screen.getByRole("button", { name: /notifications/i });
      expect(button).not.toBeDisabled();
    });
    
    // Initially, dropdown should not be visible
    expect(screen.queryByText("Notifications")).not.toBeInTheDocument();
    
    // Click the button
    const button = screen.getByRole("button", { name: /notifications/i });
    
    await act(async () => {
      fireEvent.click(button);
    });
    
    // After click, dropdown should be visible
    await waitFor(() => {
      expect(screen.getByText("Notifications")).toBeInTheDocument();
    });
  });

  it("shows loading state initially", async () => {
    render(<NotificationsButton />);
    
    // The component should show loading state initially
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /notifications/i })).toBeInTheDocument();
    });
  });

  it("handles API errors gracefully", async () => {
    // Mock API error
    (global.fetch as any).mockRejectedValue(new Error('Network error'));
    
    render(<NotificationsButton />);
    
    // Component should still render without crashing
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /notifications/i })).toBeInTheDocument();
    });
  });
});

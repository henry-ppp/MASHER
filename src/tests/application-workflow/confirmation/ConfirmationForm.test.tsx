// components/ta-application-workflow/ConfirmationForm.test.tsx
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import ConfirmationForm from "../../../components/ta-application-workflow/confirmation-form/ConfirmationForm";
import * as Store from "../../../lib/ta-workflow/useTAApplicationLocal";

// Mock Next.js router
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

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

// Mock the useTAApplicationLocal hook
vi.mock("../../../lib/ta-workflow/useTAApplicationLocal", () => ({
  useTAApplicationLocal: vi.fn(),
}));

describe("ConfirmationForm", () => {
  const mockFormData = {
    basicInfo: {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@ubc.ca",
      phone: "604-555-0123",
      studentNumber: "12345678",
    },
    academicProfile: {
      major: "Mathematics",
      yearStanding: "3rd Year",
      gpa: "3.8",
      percentage: "85%",
    },
    domainPreferences: {
      preferredTerms: ["2024W1"],
      domains: ["CPSC 110"],
      courseDisplayNames: ["CPSC 110 - Computation, Programs, and Programming"],
      coursePriorities: ["1"],
    },
    previousExperience: {
      taSummary: "Previous TA experience in CPSC 110",
      skills: ["Python", "Teaching"],
      qualifications: ["Teaching Certificate"],
    },
    weeklyAvailability: {
      availability: {
        monday: { selected: true, time: "09:00 - 12:00", day: "Monday", dayOfWeek: 1 },
        tuesday: { selected: true, time: "14:00 - 17:00", day: "Tuesday", dayOfWeek: 2 },
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
    (Store.useTAApplicationLocal as any).mockReturnValue({
      formData: mockFormData,
    });
  });

  it("renders the confirmation form", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Confirm Your Application")).toBeInTheDocument();
    expect(screen.getByText("Review all sections before submitting your application")).toBeInTheDocument();
  });

  it("displays all section headers", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Basic Information")).toBeInTheDocument();
    expect(screen.getByText("Academic Profile")).toBeInTheDocument();
    expect(screen.getByText("Domain & Preferences")).toBeInTheDocument();
    expect(screen.getByText("Previous Experience")).toBeInTheDocument();
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
  });

  it("shows basic information by default", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("First Name")).toBeInTheDocument();
    expect(screen.getByText("John")).toBeInTheDocument();
    expect(screen.getByText("Last Name")).toBeInTheDocument();
    expect(screen.getByText("Doe")).toBeInTheDocument();
  });

  it("handles form submission when confirmed", async () => {
    const mockOnSubmit = vi.fn();
    const user = userEvent.setup();
    
    render(<ConfirmationForm onSubmit={mockOnSubmit} />);
    
    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    
    const submitButton = screen.getByText("Submit Application");
    await user.click(submitButton);
    
    expect(mockOnSubmit).toHaveBeenCalled();
  });

  it("prevents submission when not confirmed", async () => {
    const mockOnSubmit = vi.fn();
    const user = userEvent.setup();
    
    render(<ConfirmationForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole("button", { name: "Submit Application" });
    expect(submitButton).toBeDisabled();
    
    await user.click(submitButton);
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("handles edit navigation", async () => {
    const mockOnNavigate = vi.fn();
    const user = userEvent.setup();
    
    render(<ConfirmationForm onNavigate={mockOnNavigate} />);
    
    // Find and click the edit button for basic info
    const editButtons = screen.getAllByTitle(/Edit/);
    const basicInfoEditButton = editButtons.find(button => 
      button.getAttribute('title')?.includes('Basic Information')
    );
    
    if (basicInfoEditButton) {
      await user.click(basicInfoEditButton);
      expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/basic-info?fromConfirmation=true&fromSection=basic-info");
    }
  });

  it("handles localStorage operations", () => {
    render(<ConfirmationForm />);
    
    // Test that localStorage is accessed
    expect(localStorageMock.getItem).toHaveBeenCalledWith("user");
  });

  it("displays confirmation checkbox and text", () => {
    render(<ConfirmationForm />);
    
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
    expect(screen.getByText(/I confirm that all information provided is accurate and complete/)).toBeInTheDocument();
  });

  it("displays save draft button", () => {
    render(<ConfirmationForm />);
    
    expect(screen.getByText("Save Draft")).toBeInTheDocument();
  });

  it("displays application submission section", () => {
    render(<ConfirmationForm />);
    
    expect(screen.getByText("Application Submission")).toBeInTheDocument();
    expect(screen.getByText(/By submitting this application/)).toBeInTheDocument();
  });

  it("displays important notice", () => {
    render(<ConfirmationForm />);
    
    expect(screen.getByText("Important Notice")).toBeInTheDocument();
    expect(screen.getByText(/Please ensure all information is correct/)).toBeInTheDocument();
  });
});

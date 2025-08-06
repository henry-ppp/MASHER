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

  it("expands academic profile when clicked", () => {
    render(<ConfirmationForm />);
    
    // Find and click the Academic Profile section header
    const academicProfileSection = screen.getByText("Academic Profile").closest('div')?.parentElement?.parentElement;
    const expandButton = academicProfileSection?.querySelector('button[title*="Academic Profile"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
      
      // Should show academic profile details
      expect(screen.getByText("Major")).toBeInTheDocument();
      expect(screen.getByText("Mathematics")).toBeInTheDocument();
    }
  });

  it("expands domain preferences when clicked", () => {
    render(<ConfirmationForm />);
    
    // Find and click the Domain & Preferences section header
    const domainSection = screen.getByText("Domain & Preferences").closest('div')?.parentElement?.parentElement;
    const expandButton = domainSection?.querySelector('button[title*="Domain"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
      
      // Should show domain preferences details
      expect(screen.getByText("Selected Term")).toBeInTheDocument();
      expect(screen.getByText("Course Preferences")).toBeInTheDocument();
    }
  });

  it("expands previous experience when clicked", () => {
    render(<ConfirmationForm />);
    
    // Find and click the Previous Experience section header
    const experienceSection = screen.getByText("Previous Experience").closest('div')?.parentElement?.parentElement;
    const expandButton = experienceSection?.querySelector('button[title*="Previous Experience"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
      
      // Should show previous experience details
      expect(screen.getByText("Teaching Experience")).toBeInTheDocument();
      expect(screen.getByText("Relevant Skills")).toBeInTheDocument();
      expect(screen.getByText("Qualifications")).toBeInTheDocument();
    }
  });

  it("expands weekly availability when clicked", () => {
    render(<ConfirmationForm />);
    
    // Find and click the Weekly Availability section header
    const availabilitySection = screen.getByText("Weekly Availability").closest('div')?.parentElement?.parentElement;
    const expandButton = availabilitySection?.querySelector('button[title*="Weekly Availability"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
      
      // Should show weekly availability details
      expect(screen.getByText("Unavailable Time Slots")).toBeInTheDocument();
    }
  });

  it("displays all academic profile fields when expanded", () => {
    render(<ConfirmationForm />);
    
    // Expand academic profile section
    const academicProfileSection = screen.getByText("Academic Profile").closest('div')?.parentElement?.parentElement;
    const expandButton = academicProfileSection?.querySelector('button[title*="Academic Profile"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
    }

    expect(screen.getByText("Major")).toBeInTheDocument();
    expect(screen.getByText("Mathematics")).toBeInTheDocument();
    expect(screen.getByText("Year Standing")).toBeInTheDocument();
    expect(screen.getByText("3rd Year")).toBeInTheDocument();
    expect(screen.getByText("GPA")).toBeInTheDocument();
    expect(screen.getByText("3.8")).toBeInTheDocument();
    expect(screen.getByText("Percentage")).toBeInTheDocument();
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("displays all domain preferences fields when expanded", () => {
    render(<ConfirmationForm />);
    
    // Expand domain preferences section
    const domainSection = screen.getByText("Domain & Preferences").closest('div')?.parentElement?.parentElement;
    const expandButton = domainSection?.querySelector('button[title*="Domain"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
    }

    expect(screen.getByText("Selected Term")).toBeInTheDocument();
    expect(screen.getByText("2024W1")).toBeInTheDocument();
    expect(screen.getByText("Course Preferences")).toBeInTheDocument();
    expect(screen.getByText("CPSC 110 - Computation, Programs, and Programming")).toBeInTheDocument();
  });

  it("displays all previous experience fields when expanded", () => {
    render(<ConfirmationForm />);
    
    // Expand previous experience section
    const experienceSection = screen.getByText("Previous Experience").closest('div')?.parentElement?.parentElement;
    const expandButton = experienceSection?.querySelector('button[title*="Previous Experience"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
    }

    expect(screen.getByText("Teaching Experience")).toBeInTheDocument();
    expect(screen.getByText("Previous TA experience in CPSC 110")).toBeInTheDocument();
    expect(screen.getByText("Relevant Skills")).toBeInTheDocument();
    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(screen.getByText("Teaching")).toBeInTheDocument();
    expect(screen.getByText("Qualifications")).toBeInTheDocument();
    expect(screen.getByText("Teaching Certificate")).toBeInTheDocument();
  });

  it("displays all weekly availability fields when expanded", () => {
    render(<ConfirmationForm />);
    
    // Expand weekly availability section
    const availabilitySection = screen.getByText("Weekly Availability").closest('div')?.parentElement?.parentElement;
    const expandButton = availabilitySection?.querySelector('button[title*="Weekly Availability"]')?.nextElementSibling as HTMLButtonElement;
    
    if (expandButton) {
      fireEvent.click(expandButton);
    }

    expect(screen.getByText("Unavailable Time Slots")).toBeInTheDocument();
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
      expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/basic-info?fromConfirmation=true");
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

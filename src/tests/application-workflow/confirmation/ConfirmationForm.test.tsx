// components/ta-application-workflow/ConfirmationForm.test.tsx
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import ConfirmationForm from "../../../components/ta-application-workflow/confirmation-form/ConfirmationForm";
import * as Store from "../../../lib/ta-workflow/useTAApplicationStore";

const mockFormData = {
  basicInfo: {
    firstName: "Alice",
    lastName: "Smith",
    email: "alice.smith@university.edu",
    phone: "555-987-6543",
    studentNumber: "87654321"
  },
  academicProfile: {
    programLevel: "Graduate",
    yearStanding: "2nd Year",
    major: "Mathematics",
    gpa: "4.0"
  },
  domainPreferences: {
    domains: ["Calculus", "Algebra"],
    applicationType: "GTA",
    preferredTerms: ["Winter Term 1"]
  },
  previousExperience: {
    taSummary: "TA for Calculus I and II.",
    skills: ["LaTeX", "R", "Python"],
    qualifications: ["Math Olympiad Winner"],
    relevantCourses: ["MATH 100", "MATH 200"]
  },
  weeklyAvailability: {
    availability: {
      "monday-9am": { id: "monday-9am", day: "Monday", time: "9:00 AM - 10:00 AM", selected: true }
    }
  }
};

vi.mock("../../../lib/ta-workflow/useTAApplicationStore", () => ({
  useTAApplicationStore: () => ({
    formData: mockFormData
  })
}));

describe("ConfirmationForm", () => {
  it("renders the application review header", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Confirm Your Application")).toBeInTheDocument();
  });

  it("renders the ready to submit status", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Ready to Submit")).toBeInTheDocument();
  });

  it("renders all application sections in sidebar", () => {
    render(<ConfirmationForm />);
    expect(screen.getAllByText("Basic Information")).toHaveLength(2); // One in sidebar, one in main content
    expect(screen.getByText("Academic Profile")).toBeInTheDocument();
    expect(screen.getByText("Domain & Preferences")).toBeInTheDocument();
    expect(screen.getByText("Previous Experience")).toBeInTheDocument();
    expect(screen.getByText("Weekly Availability")).toBeInTheDocument();
  });

  it("renders section summaries", () => {
    render(<ConfirmationForm />);
    // Check for section summary content that's visible in the default basic info view
    expect(screen.getByText("First Name")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Last Name")).toBeInTheDocument();
    expect(screen.getByText("Smith")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("alice.smith@university.edu")).toBeInTheDocument();
    expect(screen.getByText("Phone")).toBeInTheDocument();
    expect(screen.getByText("555-987-6543")).toBeInTheDocument();
    expect(screen.getByText("Student Number")).toBeInTheDocument();
    expect(screen.getByText("87654321")).toBeInTheDocument();
  });

  it("allows navigation between sections", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    
    // Click on Academic Profile section
    const academicProfileButton = screen.getByText("Academic Profile");
    await user.click(academicProfileButton);
    
    // Should show academic profile details
    expect(screen.getByText("Program Level")).toBeInTheDocument();
    expect(screen.getByText("Graduate")).toBeInTheDocument();
  });

  it("renders the edit button for selected section", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Edit Basic Information")).toBeInTheDocument();
  });

  it("calls onNavigate when edit button is clicked", async () => {
    const user = userEvent.setup();
    const mockOnNavigate = vi.fn();
    render(<ConfirmationForm onNavigate={mockOnNavigate} />);
    
    const editButton = screen.getByText("Edit Basic Information");
    await user.click(editButton);
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/basic-info?fromConfirmation=true");
  });

  it("renders the application submission section", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Application Submission")).toBeInTheDocument();
  });

  it("renders the important notice", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Important Notice")).toBeInTheDocument();
    expect(screen.getByText(/Please ensure all information is correct before submission/i)).toBeInTheDocument();
  });

  it("renders the confirmation checkbox", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
    expect(screen.getByText(/I confirm that all information provided is accurate and complete/i)).toBeInTheDocument();
  });

  it("disables submit until checkbox is checked", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);

    const submitButton = screen.getByRole("button", { name: /submit application/i });
    expect(submitButton).toBeDisabled();

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);
    expect(submitButton).toBeEnabled();
  });

  it("calls onSubmit when confirmed and submitted", async () => {
    const handleSubmit = vi.fn();
    const user = userEvent.setup();
    render(<ConfirmationForm onSubmit={handleSubmit} />);

    const checkbox = screen.getByRole("checkbox");
    await user.click(checkbox);

    const submitButton = screen.getByRole("button", { name: /submit application/i });
    await user.click(submitButton);

    expect(handleSubmit).toHaveBeenCalled();
  });

  it("renders save draft button", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("button", { name: /save draft/i })).toBeInTheDocument();
  });

  it("renders submit application button", () => {
    render(<ConfirmationForm />);
    expect(screen.getByRole("button", { name: /submit application/i })).toBeInTheDocument();
  });

  it("renders review timeline information", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText(/Application will be reviewed within 2-3 weeks/i)).toBeInTheDocument();
  });

  it("has proper form structure", () => {
    render(<ConfirmationForm />);
    const form = screen.getByText("Submit Application").closest("form");
    expect(form).toBeInTheDocument();
  });

  it("shows application status information", () => {
    render(<ConfirmationForm />);
    expect(screen.getByText("Review Date")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Review Status")).toBeInTheDocument();
    expect(screen.getByText("Pending Submission")).toBeInTheDocument();
  });

  it("displays detailed section content when section is selected", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    // Click on Domain & Preferences section
    const domainButton = screen.getByText("Domain & Preferences");
    await user.click(domainButton);
    // Should show domain preferences details
    expect(screen.getByText("Application Type")).toBeInTheDocument();
    expect(screen.getByText("GTA")).toBeInTheDocument();
    expect(screen.getByText("Domains")).toBeInTheDocument();
    expect(screen.getByText("Preferred Terms")).toBeInTheDocument();
    // Domains and preferred terms are rendered as chips
  });

  it("shows section title in main content when section is selected", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    
    // Click on a section to view details
    const academicButton = screen.getByText("Academic Profile");
    await user.click(academicButton);
    
    // Should show the section title in the main content area
    expect(screen.getAllByText("Academic Profile")).toHaveLength(2); // One in sidebar, one in main content
  });

  it("sets localStorage and redirects when Save Draft is clicked", async () => {
    const user = userEvent.setup();
    // Mock window.location.href
    const originalLocation = window.location;
    delete window.location;
    window.location = { href: "" } as any;
    render(<ConfirmationForm />);
    const saveDraftButton = screen.getByRole("button", { name: /save draft/i });
    await user.click(saveDraftButton);
    expect(localStorage.getItem("taApplicationLastDraftPage")).toBe("/ta-application/confirmation");
    expect(window.location.href).toBe("/ta-application");
    window.location = originalLocation;
  });

  it("displays all academic profile fields", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    const academicProfileButton = screen.getByText("Academic Profile");
    await user.click(academicProfileButton);
    expect(screen.getByText("Program Level")).toBeInTheDocument();
    expect(screen.getByText("Graduate")).toBeInTheDocument();
    expect(screen.getByText("Year Standing")).toBeInTheDocument();
    expect(screen.getByText("2nd Year")).toBeInTheDocument();
    expect(screen.getByText("Major")).toBeInTheDocument();
    expect(screen.getByText("Mathematics")).toBeInTheDocument();
    expect(screen.getByText("GPA")).toBeInTheDocument();
    expect(screen.getByText("4.0")).toBeInTheDocument();
  });

  it("displays all domain preferences fields", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    const domainButton = screen.getByText("Domain & Preferences");
    await user.click(domainButton);
    expect(screen.getByText("Application Type")).toBeInTheDocument();
    expect(screen.getByText("GTA")).toBeInTheDocument();
    expect(screen.getByText("Domains")).toBeInTheDocument();
    expect(screen.getByText("Preferred Terms")).toBeInTheDocument();
    // Domains and preferred terms are rendered as chips
  });

  it("displays all previous experience fields", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    const prevExpButton = screen.getByText("Previous Experience");
    await user.click(prevExpButton);
    expect(screen.getByText("TA Summary")).toBeInTheDocument();
    // Skills, Qualifications, Relevant Courses are rendered as chips
  });

  it("displays all weekly availability fields", async () => {
    const user = userEvent.setup();
    render(<ConfirmationForm />);
    const weeklyButton = screen.getByText("Weekly Availability");
    await user.click(weeklyButton);
    expect(screen.getByText("Selected Time Slots")).toBeInTheDocument();
    // Time slots are rendered as chips
  });
});

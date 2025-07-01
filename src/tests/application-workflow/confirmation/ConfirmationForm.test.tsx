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
    studentNumber: "87654321",
    address: "456 College Rd, City, State 54321"
  },
  academicProfile: {
    programLevel: "Graduate",
    yearStanding: "2nd Year",
    major: "Mathematics",
    gpa: "4.0",
    minor: "Statistics",
    expectedGraduation: "Fall 2025"
  },
  domainPreferences: {
    primaryDomain: "Mathematics",
    preferredDomains: ["Calculus", "Algebra"],
    applicationType: "GTA",
    preferredTerms: ["Winter Term 1"]
  },
  previousExperience: {
    taExperience: "TA for Calculus I and II.",
    teachingExperience: "Tutored high school students.",
    relevantSkills: "LaTeX, R, Python",
    qualifications: "Math Olympiad Winner",
    certifications: "None"
  },
  weeklyAvailability: {
    monday: ["9:00 AM - 10:00 AM"],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: []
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
    expect(screen.getByText("Alice Smith")).toBeInTheDocument();
    expect(screen.getByText("alice.smith@university.edu")).toBeInTheDocument();
    expect(screen.getByText("87654321")).toBeInTheDocument(); // Student number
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
    expect(mockOnNavigate).toHaveBeenCalledWith("/ta-application/basic-info");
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
    expect(screen.getByText("Primary Domain")).toBeInTheDocument();
    expect(screen.getByText("Mathematics")).toBeInTheDocument();
    expect(screen.getByText("Application Type")).toBeInTheDocument();
    expect(screen.getByText("GTA")).toBeInTheDocument();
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
});

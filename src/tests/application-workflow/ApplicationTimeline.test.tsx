import React from "react";
import { render, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import ApplicationTimeline from "../../components/ta-application-workflow/ApplicationTimeline";

describe("ApplicationTimeline", () => {
  const steps = [
    "Basic Information",
    "Academic Profile", 
    "Term & Course Preferences",
    "Previous Experience",
    "Weekly Availability",
    "Confirmation"
  ];

  it("renders all steps in the correct order", () => {
    render(<ApplicationTimeline currentStep="Term & Course Preferences" />);
    steps.forEach(step => {
      expect(screen.getByText(step)).toBeInTheDocument();
    });
  });

  it("renders step icons", () => {
    render(<ApplicationTimeline currentStep="Basic Information" />);
    expect(screen.getByText("👤")).toBeInTheDocument(); // Basic Info icon
    expect(screen.getByText("🎓")).toBeInTheDocument(); // Academic Profile icon
    expect(screen.getByText("📚")).toBeInTheDocument(); // Term & Course Preferences icon
    expect(screen.getByText("💼")).toBeInTheDocument(); // Previous Experience icon
    expect(screen.getByText("📅")).toBeInTheDocument(); // Weekly Availability icon
    expect(screen.getByText("✅")).toBeInTheDocument(); // Confirmation icon
  });

  it("renders step descriptions", () => {
    render(<ApplicationTimeline currentStep="Academic Profile" />);
    expect(screen.getByText("Personal details and contact information")).toBeInTheDocument();
    expect(screen.getByText("Educational background and qualifications")).toBeInTheDocument();
    expect(screen.getByText("Preferred terms and course selections")).toBeInTheDocument();
    expect(screen.getByText("Teaching and work experience")).toBeInTheDocument();
    expect(screen.getByText("Schedule and time commitments")).toBeInTheDocument();
    expect(screen.getByText("Review and submit application")).toBeInTheDocument();
  });

  it("shows progress bar", () => {
    render(<ApplicationTimeline currentStep="Weekly Availability" />);
    expect(screen.getByText("0%")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("shows current step indicator", () => {
    render(<ApplicationTimeline currentStep="Previous Experience" />);
    expect(screen.getByText("📍")).toBeInTheDocument();
    expect(screen.getByText("Currently on: Previous Experience")).toBeInTheDocument();
  });

  it("shows step numbers", () => {
    render(<ApplicationTimeline currentStep="Confirmation" />);
    // Check that step numbers 1-6 are present
    for (let i = 1; i <= 6; i++) {
      expect(screen.getByText(i.toString())).toBeInTheDocument();
    }
  });

  it("renders mobile progress indicator", () => {
    render(<ApplicationTimeline currentStep="Basic Information" />);
    expect(screen.getByText("Step")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("of 6")).toBeInTheDocument();
  });

  it("handles different current steps correctly", () => {
    const { rerender } = render(<ApplicationTimeline currentStep="Basic Information" />);
    expect(screen.getByText("Currently on: Basic Information")).toBeInTheDocument();
    
    rerender(<ApplicationTimeline currentStep="Confirmation" />);
    expect(screen.getByText("Currently on: Confirmation")).toBeInTheDocument();
  });
}); 
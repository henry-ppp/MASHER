import React from "react";
import { render, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import ApplicationTimeline from "../../components/ta-application-workflow/ApplicationTimeline";

describe("ApplicationTimeline", () => {
  const steps = [
    "Basic Information",
    "Academic Profile",
    "Domain Selection",
    "Previous Experience",
    "Weekly Availability",
    "Confirmation"
  ];

  it("renders all steps in the correct order", () => {
    render(<ApplicationTimeline currentStep="Domain Selection" />);
    const stepElements = screen.getAllByTestId("timeline-step");
    expect(stepElements).toHaveLength(steps.length);
    stepElements.forEach((el, idx) => {
      expect(el).toHaveTextContent(steps[idx]);
    });
  });

  it("highlights the current step", () => {
    render(<ApplicationTimeline currentStep="Previous Experience" />);
    const current = screen.getByText("Previous Experience");
    expect(current).toHaveClass("font-bold"); // or whatever class you use for highlight
  });

  it("does not highlight other steps", () => {
    render(<ApplicationTimeline currentStep="Weekly Availability" />);
    const notCurrent = screen.getByText("Basic Information");
    expect(notCurrent).not.toHaveClass("font-bold"); // or whatever class you use for highlight
  });

  it("renders the first step as current if currentStep is the first step", () => {
    render(<ApplicationTimeline currentStep="Basic Information" />);
    const current = screen.getByText("Basic Information");
    expect(current).toHaveClass("font-bold");
  });

  it("renders the last step as current if currentStep is the last step", () => {
    render(<ApplicationTimeline currentStep="Confirmation" />);
    const current = screen.getByText("Confirmation");
    expect(current).toHaveClass("font-bold");
  });
}); 
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import TASummarySection from "../../../components/ta-application-workflow/previous-experience/TASummarySection";

describe("TASummarySection", () => {
  it("renders the TA summary textarea", () => {
    render(<TASummarySection />);
    expect(screen.getByLabelText(/Summary of Previous TA Work/i)).toBeInTheDocument();
  });

  it("displays the provided taSummary value", () => {
    const mockData = {
      taSummary: "I have experience as a TA for Computer Science courses",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    render(<TASummarySection data={mockData} />);
    expect(screen.getByDisplayValue("I have experience as a TA for Computer Science courses")).toBeInTheDocument();
  });

  it("calls onChange when textarea value changes", () => {
    const mockOnChange = vi.fn();
    const mockData = {
      taSummary: "",
      skills: [],
      qualifications: [],
      relevantCourses: []
    };
    
    render(<TASummarySection data={mockData} onChange={mockOnChange} />);
    
    const textarea = screen.getByLabelText(/Summary of Previous TA Work/i);
    fireEvent.change(textarea, { target: { value: "New TA experience summary" } });
    
    expect(mockOnChange).toHaveBeenCalledWith({
      ...mockData,
      taSummary: "New TA experience summary"
    });
  });
});

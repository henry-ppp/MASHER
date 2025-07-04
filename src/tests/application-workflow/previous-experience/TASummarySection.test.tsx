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

  it("shows error if summary exceeds 250 characters", () => {
    render(<TASummarySection data={{ taSummary: "", skills: [], qualifications: [], relevantCourses: [] }} />);
    const textarea = screen.getByLabelText(/Summary of Previous TA Work/i);
    fireEvent.change(textarea, { target: { value: "a".repeat(251) } });
    expect(screen.getByText(/must be at most 250 characters/i)).toBeInTheDocument();
  });

  it("shows error if summary contains invalid characters", async () => {
    render(<TASummarySection data={{ taSummary: "", skills: [], qualifications: [], relevantCourses: [] }} />);
    const textarea = screen.getByLabelText(/Summary of Previous TA Work/i);
    fireEvent.change(textarea, { target: { value: "Value with #invalid" } });
    expect(await screen.findByTestId("summary-error", {}, { timeout: 5000 })).toHaveTextContent(/contains invalid characters/i);
  });

  it("sanitizes HTML tags from summary", () => {
    const mockOnChange = vi.fn();
    render(<TASummarySection data={{ taSummary: "", skills: [], qualifications: [], relevantCourses: [] }} onChange={mockOnChange} />);
    const textarea = screen.getByLabelText(/Summary of Previous TA Work/i);
    fireEvent.change(textarea, { target: { value: "Summary <b>bold</b>" } });
    expect(mockOnChange).toHaveBeenCalledWith(expect.objectContaining({ taSummary: "Summary bold" }));
  });
});
